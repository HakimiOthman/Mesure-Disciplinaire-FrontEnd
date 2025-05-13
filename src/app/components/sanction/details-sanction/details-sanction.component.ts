import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SanctionService } from 'src/app/services/sanction.service';
import { ConfirmationService, Message, MessageService } from 'primeng/api';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { isDate } from 'date-fns';

@Component({
  selector: 'app-details-sanction',
  templateUrl: './details-sanction.component.html',
  styleUrls: ['./details-sanction.component.css'],
  providers: [ConfirmationService, MessageService]
})
export class DetailsSanctionComponent implements OnInit {

  id?: number;
  isProcessed: boolean = false;
  from?: string ;
  messages: Message[] = [] ;
  sanction?: any; 
  attachments: any[] = [];
  url : string = ""
  visible: boolean = false; 
  note: string = ""; // the note that the user will write
  status: boolean= false; // if user refused or accepted the request 
  proccessedNow : boolean  = false ;

  constructor(public ref: DynamicDialogRef, private confirmationService: ConfirmationService, private messageService: MessageService,
              public config: DynamicDialogConfig, private route: ActivatedRoute, 
              private sanctionService: SanctionService, private router: Router ) { }

  ngOnInit() {
    this.messages = [{ severity: 'warn', detail: "Ce type des fichier est insupportable" }];
    this.id = this.config.data.id ; 
    this.from = this.config.data.from ? this.config.data.from : "" ;
    this.getSanction();

  }

   getSanction() {
    this.sanctionService.getSanctionRequestById(this.id).subscribe(
      (sanction: any) => {

        console.log("Sanction data received:", sanction);
        this.sanction = sanction;
        this.isProcessed = (sanction.lastValidator && sanction.lastValidator.supervisorId === localStorage.getItem('userId') ? false : true) || this.from == "allRequests";  
        this.attachments = sanction.attachments.split('||')
        .filter((path: string) => path.trim() !== "")
        .map((path: string) => {
          var fileType = path.endsWith('.mp4') ? 'video' : 'img';
          if ( path.endsWith('.mp4') ) {
            fileType = 'video';
          }else if ( path.endsWith('.pdf') ) {
            fileType = 'pdf';
          }else if ( path.endsWith('.doc') || path.endsWith('.docx') ) {
            fileType = 'doc';
          }else if ( path.endsWith('.xls') || path.endsWith('.xlsx') || path.endsWith('.csv') ) {
            fileType = 'xls';
          }else if ( path.endsWith('.jpg') || path.endsWith('.png') || path.endsWith('.jpeg') || path.endsWith('.gif') ) {
            fileType = 'img';
          }else {
            fileType = 'other';
          }
          return { path, type: fileType };
        });
      },
      (error: any) => {
        console.error("details sanction error : ", error);
      }
    );
  }
  confirm(event: Event) {
    this.confirmationService.confirm({
        target: event.target as EventTarget,
        message: 'Are you sure you want to proceed?',
        icon: 'ti ti-exclamation-circle',
        accept: () => {
          this.status= true; 
          this.showDialog()
        }
    });
  }

  refuse(event: Event) {
    this.confirmationService.confirm({
        target: event.target as EventTarget,
        message: 'Are you sure you want to proceed?',
        icon: 'ti ti-exclamation-circle',
        accept: () => {
          this.status= false; 
          this.showDialog()
        }
    });
  }
  respondRequest(status : boolean, note?: string){
    
    const body = {
      sanctionId: this.id,
      validatorId : localStorage.getItem('userId'),
      date: new Date(),
      status: status,
      note : this.note
    };
    this.sanctionService.respondRequest(body).subscribe(
      (response: any) => {
        this.messageService.add({ severity: 'success', summary: 'Avec succes', detail: 'Votre reponse a été envoyé avec succés', life: 3000 });
        this.ngOnInit();
        this.proccessedNow = true;
        this.ref.close("3la llah ");
        setTimeout(() => {
          this.visible = false ; 
        }, 2000);
        
      },
      (error: any) => {
        console.error("respond sanction error : ", error);
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: 'Un problème est survenu.', life: 3000 });
      }
    );
  }

  // we need to extract the date and time separately 
  getDateOrTime( sanctionDate : string, dateOrTime: string){
    const date = new Date(sanctionDate);
    if(dateOrTime == "date"){
      const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: '2-digit', day: '2-digit' };
      return date.toLocaleDateString('en-US', options);
    }
    else
    {
      const hours = date.getHours().toString().padStart(2, '0');
      const minutes = date.getMinutes().toString().padStart(2, '0');
      return `${hours}:${minutes}`;
    }
  }

  getProgrss( validationLevel : string){

    const parts = validationLevel.split("/"); 
    return parseInt(parts[0]) / parseInt(parts[1]) * 100;

  }

  
  showDialog() {
    this.visible = true;
  }
  
  sendwithNote(){
    this.respondRequest(this.status, this.note)
  }
  sendwithoutNote(){
    this.respondRequest(this.status)
    this.visible = false;
  }
}
