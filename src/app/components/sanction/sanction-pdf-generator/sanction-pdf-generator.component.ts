import { Component, ElementRef, OnInit, ViewChild, Input, SimpleChanges  } from '@angular/core';
import html2canvas from 'html2canvas'; 
import jsPDF from 'jspdf';
import { GlobalDataService } from 'src/app/services/global-data.service';

@Component({
  selector: 'app-sanction-pdf-generator',
  templateUrl: './sanction-pdf-generator.component.html',
  styleUrls: ['./sanction-pdf-generator.component.css']
})
export class SanctionPdfGeneratorComponent implements OnInit {
  @ViewChild('content', { static: false }) content!: ElementRef;
  @ViewChild('canvas', { static: false }) canvas!: ElementRef<HTMLCanvasElement>;
  @Input() employee : any ;
  @Input() decision? : string ;
  @Input() pvDate? : Date ;
  @Input() sanction? : any ;
  loading = true;
  todayDate = new Date();

  constructor( private globalDataService: GlobalDataService ) { }
  ngOnInit() {
  }

  ngOnChanges(changes: SimpleChanges) {
    
    console.log("Employee : " , this.employee);

    if (changes['employee']  && this.employee ) { 
      this.loading = false ; 
      console.log('this  is employee' , this.employee) 
    }
  }
  convertImageToBase64(imageUrl: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'Anonymous';
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0);
        resolve(canvas.toDataURL('image/png'));
      };
      img.onerror = reject;
      img.src = imageUrl;
    });
  }

  seeEmployee(){
    console.log("Employee : " , this.employee);
  }

  drawOnCanvas() {
    const canvasEl: HTMLCanvasElement = this.canvas.nativeElement;
    const context = canvasEl.getContext('2d');
    if (context) {
      context.fillStyle = '#FF0000';
      context.fillRect(0, 0, 20, 20);
    }
  }
  generatePdf() : Promise<File>{
    const content = this.content.nativeElement;
    return html2canvas(content).then(canvas => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save('generated.pdf');
      const fileName =  this.employee.id+'-'+ this.decision + '-'+ this.todayDate.getDate() +'-'+ this.todayDate.getMonth() + '-'+ this.todayDate.getFullYear() +'.pdf'
      return new Promise<File>((resolve) => {
        const pdfOutput = pdf.output('blob');
        const file = new File([pdfOutput], fileName , { type: 'application/pdf' });
        resolve(file);
      });
    });
  }
  getFileContent(){
    var title ; 
    if(this.decision == 'avertissement' || this.decision == 'blame1' || this.decision == 'blame2')
    {
      if(this.decision == 'avertissement')
        title = 'إنذار';
      else if(this.decision == 'blame1')
        title = 'توبيخ 1';
      else
        title = 'توبيخ 2';

      return {
        title : title, 
        content : ''
      }
    }
  }
  getTitle(){
    var title ; 
    if(this.decision == 'avertissement' || this.decision == 'blame1' || this.decision == 'blame2' || this.decision == 'blame3')
    {
      if(this.decision == 'avertissement')
        title = 'إنذار';
      else if(this.decision == 'blame1')
        title = 'توبيخ 1';
      else if(this.decision == 'blame2')
        title = 'توبيخ 2';
      else
        title = 'توبيخ 3';

      return title;
    }
  }

  getDayTime(pvDate : Date | undefined ){
    //console.log("DAte : " , pvDate?.getDate())
    const dateOptions: Intl.DateTimeFormatOptions = { day: '2-digit', month: '2-digit', year: 'numeric' };
    const timeOptions: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit', hour12: false };

    return {
        date: pvDate?.toLocaleDateString('fr-FR', dateOptions),
        time: pvDate?.toLocaleTimeString('fr-FR', timeOptions).slice(0, 5)
    };
  }
  
}
