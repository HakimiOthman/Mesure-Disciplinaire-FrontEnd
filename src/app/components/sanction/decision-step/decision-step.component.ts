import { Component, ElementRef, Type, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SanctionService } from 'src/app/services/sanction.service';

import { GeneratePdfService } from 'src/app/services/generate-pdf.service';
import { SanctionPdfGeneratorComponent } from '../sanction-pdf-generator/sanction-pdf-generator.component';
import { GlobalDataService } from 'src/app/services/global-data.service';
import { EmployeeService } from 'src/app/services/employee.service';
import { Observable } from 'rxjs';




@Component({
  selector: 'app-decision-step',
  templateUrl: './decision-step.component.html',
  styleUrls: ['./decision-step.component.css']
})
export class DecisionStepComponent {
  src = 'assets/images/logos/TE-Connectivity-logo.png'
  file?: File ;
  number : string = '212708135115'//'212780675086';
  employee? : any ;
  userAr?: string;
  cin?: string;
  fault? : string ; 
  decision?: string; 
  pvDate?: Date;
  selectedOptions: string[] = [];
  visible: boolean = false;
  qrCode?: string ; 
  loading: boolean = true; 
  

  @ViewChild(SanctionPdfGeneratorComponent) pdfGenerator!: SanctionPdfGeneratorComponent;
  constructor( private route: ActivatedRoute, private sanctionService: SanctionService, private globalDataService: GlobalDataService, private employeeService : EmployeeService, private router: Router ) { 
  }
  
  ngOnInit() {

    this.globalDataService.invokedFunction$.subscribe((data) => {
      if (data !== null) { 
        this.ValidateSanction();
      }
    });

    this.globalDataService.currentData.subscribe((data: any) => {
      console.log("decision step TS : ------");
      console.log(this.globalDataService.currentData);
      if (data.sanctionId) {
        this.getEmployee(data.sanctionId).subscribe((arData: any) => {
          this.employee = arData;
          this.fault = arData.titleAr;
          this.cin = arData.cin;
          this.userAr = arData.userAr.first_Name + ' ' + arData.userAr.last_Name;
        });
      }
      if (data.decision)
      {
        this.decision = data.decision;
      }
      if( data.pvDate)
      {
        this.pvDate = data.pvDate;
      }
    });
  }
  async ValidateSanction() {
    
    let send = this.selectedOptions.includes('gmail') ; 
    let result = {}
    let file = await this.pdfGenerator.generatePdf(); 
    this.globalDataService.currentData.subscribe((data: any) => {
      if (data.sanctionId && data.decision ) {
        if( data.decision != 'ep')
        {
          result = {
            SanctionId: data.sanctionId,
            EmployeeNewStatus: data.decision
          }
          this.sanctionService.addDecision(result, send, file ).subscribe((response) => {
            console.log('Decision added successfully:', response);
            
          }, (error) => { 
            console.error('Error adding decision:', error);
          });

        }
        else{
          result = {
            SanctionId: data.sanctionId,
            MeetingDate: this.pvDate,
          }
          this.sanctionService.addMeeting(result , file , send ).subscribe((response) => {
            console.log('Decision added successfully:', response);
            this.router.navigate(['/dashboard/recieved-requests']);
          }, (error) => { 
            console.error('Error adding decision:', error);
          });
        }
        if(this.selectedOptions.includes('download') )
          this.generatePdf();
        if(this.selectedOptions.includes('whatsapp') )   
          this.sendMessageViaWtsp(file);
    }});
  }
  generateWtspQrCode() {
    if(this.selectedOptions.includes('whatsapp') )   
    {
      console.log("start generating wtsp ")
      this.visible = true ; 
      if( this.qrCode == null || this.qrCode == undefined ){
        this.sanctionService.generateQrCode().subscribe(data => {
          this.qrCode = data.qrCodeData;
          this.loading = false
        });
      }
    }
  }
  async sendMessageViaWtsp( file : File ){
    const number = '212708135115';
    const message = this.prepareMsg();

    this.sanctionService.sendViaWtsp(number, message, file)
      .subscribe(response => {
        console.log('Message sent:', response);
        window.location.reload();
      }, error => {
        console.error('Error sending message:', error);
      });
  }

  generatePdf() {
    this.pdfGenerator.generatePdf();
  }

  saveInputs()
  {
    console.log(this.cin , this.fault , this.userAr)
    if( this.fault )
      this.employee.titleAr = this.fault;
    if( this.cin )
      this.employee.cin = this.cin;
    if(this.userAr )
      this.employee.userAr = {
        first_Name: this.userAr, 
        last_Name: '' 
      };

    console.log("======> ", this.employee)
  }
  getEmployee(sanctionId: number): Observable<any> {
    return this.employeeService.getArabicInfo(sanctionId);
  }


  prepareMsg(): string  {
    const message = `السيد/السيدة ${this.employee.userAr.first_Name} ${this.employee.userAr.last_Name}،

      نود إبلاغكم بأنه قد تم اتخاذ إجراء عقابي ضدكم بسبب مخالفتكم لقوانين العمل. العقوبة المفروضة هي ${this.decision}.

      نرجو منكم الالتزام بالقوانين والتعليمات المقررة لتجنب أي إجراءات مستقبلية.

      شكراً لتفهمكم.`;
      console.log("test " , message)

    return message;
  }

  onCheckboxChange(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
    if (inputElement.checked) {
      this.selectedOptions.push(inputElement.id);
    } else {
      const index = this.selectedOptions.indexOf(inputElement.id);
      if (index > -1) {
        this.selectedOptions.splice(index, 1);
      }
    }
    if( inputElement.checked && inputElement.id == 'whatsapp')
      this.generateWtspQrCode();
    if( inputElement.checked && inputElement.id == 'download')
      this.generatePdf();
    console.log("selected options : " , this.selectedOptions);
    
  }
  
}
