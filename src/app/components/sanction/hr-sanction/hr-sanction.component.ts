import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmationService, MenuItem, MessageService } from 'primeng/api';
import { timeout } from 'rxjs';
import { GlobalDataService } from 'src/app/services/global-data.service';
import { SanctionService } from 'src/app/services/sanction.service';
@Component({
  selector: 'app-hr-sanction',
  templateUrl: './hr-sanction.component.html',
  styleUrls: ['./hr-sanction.component.css'],
  providers: [ConfirmationService, MessageService]
})
export class HrSanctionComponent  {
  items: MenuItem[]= [];
  activeIndex: number = 0;
  visible: boolean = false ;
  decision : string = "" ;
  santion? : number ; 
  isProcessed?: boolean ;

  constructor(private router: Router, private globalDataService : GlobalDataService, private sanctionService: SanctionService, private confirmationService: ConfirmationService, private messageService: MessageService ) {}

  ngOnInit() {
    console.log("this is onInit")
    this.items = [
      {
        label: 'Demande',
        routerLink: 'request'
      },
      {
        label: 'Sanction',
        routerLink: 'employee-status'
      },
      {
        label: 'Confirmation',
        routerLink: 'decision-step' 
      }
    ];
    this.activeIndex = 0;
  }
  

  async show(id: number, userId: string, isValidated: boolean | null ) { 
    this.isProcessed = isValidated == null ? false : true ; 
    this.activeIndex = 0;  
    this.router.navigate(['dashboard/recieved-requests/' + this.items[this.activeIndex].routerLink]);    
    this.visible = true;
    this.globalDataService.initilazeData({
      sanctionId: id,
      userId: userId,
      decision : null 
    })
    this.santion = id ; 

  }


  handleClose() {
    window.history.back();
  }
  
  refuseSanction( event : Event ) {
    console.log("===> event:  ", event)
    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: 'Are you sure you want to proceed?',
      icon: 'ti ti-exclamation-triangle',
      accept: () => {
        this.sanctionService.refuseRequest(this.santion!).subscribe(
          (data) => { 
            this.messageService.add({ severity: 'success', summary: 'Rejet avec succes', detail: 'la demande a été refusée ', life: 3000 });
            setTimeout(() => {
              this.visible = false;
              window.location.reload();
            }, 3000);

          }, (error) => { 
            this.messageService.add({ severity: 'danger', summary: 'Erreur', detail: "une erreur a suspendu l'operation", life: 3000 });
            
           });
      },
      reject: () => {
      }
    });
    
  }

  onActiveIndexChange(event:any) {
    this.activeIndex = event;
    console.log('changed ! ', this.activeIndex)
  }

  nextStep() {

    if (this.activeIndex < this.items.length - 1) {
      this.activeIndex++;
      this.router.navigate(['dashboard/recieved-requests/' + this.items[this.activeIndex].routerLink]);
    } else {
      alert('This is the last step.');
    }
    
  }

  previousStep() {
    if (this.activeIndex > 0) {
      this.activeIndex--;
      this.router.navigate(['dashboard/recieved-requests/' + this.items[this.activeIndex].routerLink]);
    } else {
      alert('This is the first step.');
    }
  }
  validateSanction( event : Event ) {
    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: 'Are you sure you want to proceed?',
      icon: 'ti ti-exclamation-triangle',
      accept: () => {
        this.globalDataService.invokeSending({ someData: 'data' });
      },
      reject: () => {
      }
    });
  }
}
