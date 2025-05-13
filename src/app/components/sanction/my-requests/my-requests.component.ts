import { Component } from '@angular/core';
import { MessageService } from 'primeng/api';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { SanctionService } from 'src/app/services/sanction.service';
import { DetailsSanctionComponent } from '../details-sanction/details-sanction.component';

@Component({
  selector: 'app-my-requests',
  templateUrl: './my-requests.component.html',
  styleUrls: ['./my-requests.component.css'],
  providers: [DialogService, MessageService]
})
export class MyRequestsComponent {

  myrequests: any[] = []; 
  loading: boolean = true;
  currentSanctionRequest : any = undefined; 
  ref: DynamicDialogRef  | undefined;
  
  constructor( private sanctionService: SanctionService, public dialogService: DialogService, public messageService: MessageService) {}

  ngOnInit(): void {
    this.getMyRequests();
  }

  getMyRequests(): void {
    this.sanctionService.getMyRequests()?.subscribe(
      (myrequests: any[]) => {
        this.myrequests = myrequests;
        this.loading = false;
      },
      (error: any) => {
        this.loading = false;
        console.error('Error retrieving sanction requests:', error);
      }
    );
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
      header: 'demande de Sanction N° ' + id ,
      width: '70%',
      contentStyle: { overflow: 'auto' },
      baseZIndex: 10000,
      maximizable: true,
      data: { id : id , 
              from : 'myRequests'
      }
      });
    }
}
