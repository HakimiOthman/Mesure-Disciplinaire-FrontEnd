import { ChangeDetectorRef, Component, ElementRef, QueryList, ViewChild, ViewChildren } from '@angular/core';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { EmployeeService } from 'src/app/services/employee.service';
import { GlobalDataService } from 'src/app/services/global-data.service';
import { SanctionService } from 'src/app/services/sanction.service';

@Component({
  selector: 'app-sanction-report-pdf-generator',
  templateUrl: './sanction-report-pdf-generator.component.html',
  styleUrls: ['./sanction-report-pdf-generator.component.css']
})
export class SanctionReportPdfGeneratorComponent {
  @ViewChildren('pdfContent') pdfContents!: QueryList<ElementRef>;
  @ViewChild('canvas', { static: false }) canvas!: ElementRef<HTMLCanvasElement>;

  activeSlideIndex: number = 0;

  employee: any;
  decision?: string;
  pvDate?: Date;
  loading = true;
  todayDate = new Date();
  items: any[] = [];
  reportData: any;
  mapData: any;

  constructor(
    private globalDataService: GlobalDataService,
    private employeeService: EmployeeService,
    private sanctionService: SanctionService,
    private cd: ChangeDetectorRef
  ) { }

  ngOnInit() {
    this.globalDataService.currentData.subscribe((data: any) => {
      if (data) {
        this.employeeService.getArabicInfo(data.sanctionId).subscribe(
          (employeeData: any) => {
            this.employee = employeeData;
            this.globalDataService.currentUserData.subscribe((userData: any) => {
              this.reportData = { ...userData, request_Date: employeeData.request_Date };
              this.cd.detectChanges();
            });
            this.loading = false;
          },
          (error) => {
            console.error('Error fetching employee data:', error);
          }
        );
        this.decision = data.decision;
        if (data.decision == 'map') {
          this.globalDataService.currentMapData.subscribe((mapData: any) => {
            let nextDay = new Date();
            nextDay.setDate(mapData.endDate.getDate() + 1);
            this.mapData = { ...mapData, nextDay: new Date(nextDay) };
          });
        }
        this.pvDate = data.pvDate;
        this.loading = false;
      }
    });

    this.items = [
      { file: 'report' },
      { file: 'decision' },
    ];
  }

  async generatePdf() {
    const pdfContentsArray = this.pdfContents.toArray();

    if (pdfContentsArray.length === 0) {
      alert('Contenu PDF introuvable');
      return;
    }

    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();

      // Loop through all pages
      for (let i = 0; i < pdfContentsArray.length; i++) {
        const contentElement = pdfContentsArray[i]?.nativeElement;

        if (!contentElement) {
          console.warn(`Page ${i + 1} content not found`);
          continue;
        }

        // Generate canvas for current page
        const canvas = await html2canvas(contentElement, {
          scale: 2,
          useCORS: true,
          allowTaint: true
        });

        const imgData = canvas.toDataURL('image/png');
        const imgProps = pdf.getImageProperties(imgData);
        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

        // Add new page if not the first page
        if (i > 0) {
          pdf.addPage();
        }

        // Add image to current page
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      }

      // Save the PDF
      pdf.save(`${this.employee?.id || 'report'}-${this.decision || 'decision'}.pdf`);

    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Erreur lors de la génération du PDF');
    }
  }

  onPageChange(event: any) {
    this.activeSlideIndex = event.page ?? 0;
  }

  getTitle() {
    if (this.decision == 'map') return 'توقيف مؤقت عن العمل';
    if (this.decision == 'licenciement') return 'إشعار بمقرر الفصل';
    return '';
  }
}
