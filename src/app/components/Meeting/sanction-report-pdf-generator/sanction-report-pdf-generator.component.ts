import { ChangeDetectorRef, Component, ElementRef, ViewChild } from '@angular/core';
import { EmployeeService } from 'src/app/services/employee.service';
import { GlobalDataService } from 'src/app/services/global-data.service';
import { SanctionService } from 'src/app/services/sanction.service';

@Component({
  selector: 'app-sanction-report-pdf-generator',
  templateUrl: './sanction-report-pdf-generator.component.html',
  styleUrls: ['./sanction-report-pdf-generator.component.css']
})
export class SanctionReportPdfGeneratorComponent {
  @ViewChild('content', { static: false }) content!: ElementRef;
  @ViewChild('canvas', { static: false }) canvas!: ElementRef<HTMLCanvasElement>;
  employee: any;
  decision?: string;
  pvDate?: Date;
  loading = true;
  todayDate = new Date();
  items: any[] = [];
  reportData: any;
  mapData: any;

  constructor(private globalDataService: GlobalDataService, private employeeService: EmployeeService, private sanctionService: SanctionService, private cd: ChangeDetectorRef ) {}
  ngOnInit() {
    this.globalDataService.currentData.subscribe((data: any) => {
      if (data) {
        this.employeeService.getArabicInfo(data.sanctionId).subscribe(
          (employeeData: any) => {
            this.employee = employeeData;
            console.log("=====> Employee : ", employeeData)
            this.globalDataService.currentUserData.subscribe((data: any) => {
              this.reportData = { ...data,  request_Date : employeeData.request_Date };
              console.log("=====> Report Data ", this.reportData)
              this.cd.detectChanges();
            });
            this.loading = false;
          },
          (error) => {
            console.error('Error fetching employee data:', error);
          }
        );
        this.decision = data.decision;
        if(data.decision == 'map'){
          this.globalDataService.currentMapData.subscribe((mapData: any) => {
            let nextDay = new Date();
            nextDay.setDate(mapData.endDate.getDate() + 1);
            this.mapData = {...mapData, nextDay: new Date(nextDay) };
            console.log("============> Map Data ", this.mapData)
          });
        }
        this.pvDate = data.pvDate;
        this.loading = false;
      }
    });

    

    this.items = [
      { file: 'report' },
      { file: 'decision' },
      // Add more items as needed
    ];
  }
  getEmployee1() {
    // Mock data for demonstration
    return {
      userAr: {
        first_Name: 'أحمد',
        last_Name: 'بن علي'
      },
      cin: 'S712574',
      id: 'TE12345',
      titleAr: 'غياب غير مبرر'
    };
  }

  getEmployee2() {
    // Mock data for demonstration
    return {
      userAr: {
        first_Name: 'سعيد',
        last_Name: 'الزهر'
      },
      cin: 'S123456',
      id: 'TE67890',
      titleAr: 'تأخير في العمل'
    };
  }
  getTitle(){
    var title ; 
    if(this.decision == 'map' || this.decision == 'licenciement' )
    {
      if(this.decision == 'map')
      title = 'توقيف مؤقت عن العمل';
      else
      title = 'إشعار بمقرر الفصل';

      return title;
    }
  }

}
