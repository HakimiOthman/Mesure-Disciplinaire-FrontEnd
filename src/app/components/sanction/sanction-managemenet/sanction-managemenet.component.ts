import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { MessageService } from 'primeng/api';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { SanctionService } from 'src/app/services/sanction.service';
import { DetailsSanctionComponent } from '../details-sanction/details-sanction.component';
import { AuthService } from 'src/app/services/auth.service';
import { ConfirmationService } from 'primeng/api';

@Component({
  selector: 'app-sanction-managemenet',
  templateUrl: './sanction-managemenet.component.html',
  styleUrls: ['./sanction-managemenet.component.css'],
  providers: [DialogService, MessageService,ConfirmationService]
})
export class SanctionManagemenetComponent implements OnInit {
  @ViewChild('dialogHeader') dialogHeader?: TemplateRef<any>
  sanctionRequests: any[]= []; // Replace 'any[]' with the actual type of SanctionRequest
  loading: boolean = true;
  ref: DynamicDialogRef | undefined;
  currentSanctionRequest : any = undefined; 
  constructor(private authService : AuthService, private sanctionService: SanctionService, public dialogService: DialogService, public messageService: MessageService,private confirmationService: ConfirmationService) {}

  ngOnInit(): void {
    this.getAllSanctionRequests();
    
  }
  getSanctionRequest(sanctionRequestId: number): void {
    this.sanctionService.getSanctionRequestById(sanctionRequestId).subscribe(
      (sanctionRequest: any) => {
        this.currentSanctionRequest = sanctionRequest;
        console.log(this.currentSanctionRequest);
      },
      (error: any) => {
        console.error('Error retrieving sanction request:', error);
      }
    );
  }
  getAllSanctionRequests(): void {
    const userRole = this.authService.getUserRole();
    console.log("Role ======",userRole);
    const userBU = this.authService.getUserBU();
    console.log("BU ======",userBU);
    this.sanctionService.getSanctionRequestsBasedOnRole(userRole, userBU).subscribe(
      (sanctionRequests: any[]) => {
        this.sanctionRequests = sanctionRequests;
        console.log(this.sanctionRequests)
        this.loading = false;
      },
      (error: any) => {
        console.error('Error retrieving sanction requests:', error);
      }
    );
  }
  confirm1(event: Event, id: number) {
    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: 'Are you sure you want to proceed?',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.sanctionService.deleteSanction(id).subscribe((data) => {
          console.log('data', data)
          this.messageService.add({ severity: 'success', summary: 'Effectué', detail: "Sanctiona été supprimer difinitivement ", life: 3000 });
          this.ngOnInit();

        }, (error) => {
          console.log(error)

          this.messageService.add({ severity: 'error', summary: 'Erreur', detail: "Une erreur est survenue lors de l'exécution de l'opération. ", life: 3000 });
        });
      }
    });
  }
  displayFaultDetails(){
    alert("tes test") 
  }
  
  // color of status
  getSeverity(status:any ) {
    switch (status) {
        case false:
            return 'bg-danger';

        case true:
            return 'bg-success';
        default : 
            return 'primary' ;
    }
  }
  // Progress extraction from a string
  getProgrss( validationLevel : string){

    const parts = validationLevel.split("/"); 
    return parseInt(parts[0]) / parseInt(parts[1]) * 100;

  }

  getStatusSeverity(status:any ) {
    switch (status) {
        case false:
            return 'danger';

        case null:
            return 'warning';

        case true:
            return 'success';
        default : 
            return 'warning' ;
    }
  }

  getSatutsLabel(status:any ) {
    switch (status) {
        case false:
            return 'Rejeté';

        case null:
            return 'En attente';

        case true:
            return 'Validé';
        default : 
            return 'En attente' ;
    }
  }
  
  show(id : number){
    this.getSanctionRequest(id);
    this.ref = this.dialogService.open(DetailsSanctionComponent , {
      header: 'demande de Sanction N° ' + id  ,
      width: '73%',
      contentStyle: { overflow: 'auto' },
      baseZIndex: 10000,
      maximizable: true,
      data: { id : id , 
              from : 'allRequests'
            }
      }
      );
}}