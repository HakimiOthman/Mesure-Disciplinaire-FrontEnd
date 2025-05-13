import { Component, ViewChild } from '@angular/core';
import { MessageService } from 'primeng/api';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { SanctionService } from 'src/app/services/sanction.service';
import { DetailsSanctionComponent } from '../details-sanction/details-sanction.component';
import { AuthService } from 'src/app/services/auth.service';
import { HrSanctionComponent } from '../hr-sanction/hr-sanction.component';

@Component({
  selector: 'app-recieved-requests',
  templateUrl: './recieved-requests.component.html',
  styleUrls: ['./recieved-requests.component.css'],
  providers: [DialogService, MessageService]
})
export class RecievedRequestsComponent {
  isSuperOrAdmin: boolean = false;
  recievedRequests: any[] = [];
  nonValidatedRequests: any[] = [];
  loading: boolean = true;
  ref!: DynamicDialogRef ;
  currentSanctionRequest : any = undefined; 
  @ViewChild(HrSanctionComponent) hrSanctionComponent?: HrSanctionComponent;
  constructor(private auth: AuthService, private sanctionService: SanctionService, public dialogService: DialogService, public messageService: MessageService) {}

  ngOnInit(): void {
    this.loading = true;
    this.isSuperOrAdmin = this.auth.getUserRole() === 'superadmin' || this.auth.getUserRole() === 'admin';
    const userRole = this.auth.getUserRole();
    const userBU = this.auth.getUserBU();
    if( userRole == 'superadmin' || userRole == 'admin' )
      this.getPreparedRequests(userRole , userBU); // progress = 100%
    else
      this.getReceivedRequests(); // supervisor = current user
  }

  getPreparedRequests(role: string , bu : string){
    this.sanctionService.getPreparedRequestsBasedOnRole(role , bu).subscribe(
          (data: any[]) => {
            this.recievedRequests = data;
            this.loading = false;
            this.nonValidatedRequests = data.filter(request => 
              request.validate == null 
            );
            // console.log(" non validated requests ", this.nonValidatedRequests);
            // console.log(" ===> validate " + this.recievedRequests[1].validate == null || this.recievedRequests[1].validate == undefined ); 
            console.log(" =================> Prepared sanctions : ", data)
          },
          (error: any) => {
            console.error('Error loading sanctions:', error);
            this.loading = false;
          }
        );
  }

  getReceivedRequests(): void {
    this.sanctionService.getReceivedRequests()?.subscribe(
      (requests: any[]) => {
        this.recievedRequests = requests;
        this.loading = false;
        this.nonValidatedRequests = requests.filter(request => 
          request.lastValidator && request.lastValidator.supervisorId === localStorage.getItem('userId')  
        );
        // console.log(" non validated requests ", this.nonValidatedRequests);
        // console.log(" recieved requests ", this.recievedRequests)
      },
      (error: any) => {
        console.error('Error fetching received requests:', error);
        this.loading = false;
      }
    );
  }
  // getSanctionRequest(sanctionRequestId: number): void {
  //   this.sanctionService.getSanctionRequestById(sanctionRequestId).subscribe(
  //     (sanctionRequest: any) => {
  //       this.currentSanctionRequest = sanctionRequest;
  //     },
  //     (error: any) => {
  //       console.error('Error retrieving sanction request:', error);
  //     }
  //   );
  // }

  getSanctionRequest(sanctionRequestId: number): Promise<void> {
    return new Promise((resolve, reject) => {
      this.sanctionService.getSanctionRequestById(sanctionRequestId).subscribe(
        (sanctionRequest: any) => {
          this.currentSanctionRequest = sanctionRequest;
          resolve();
        },
        (error: any) => {
          console.error('Error retrieving sanction request:', error);
          reject(error);
        }
      );
    });
  }
  show(id : number , employeeId : string) {
    this.getSanctionRequest(id).then(() => {
      if (!this.isSuperOrAdmin) {
        // Open the DetailsSanctionComponent dialog
        this.ref = this.dialogService.open(DetailsSanctionComponent, {
          header: 'Demande de Sanction N° ' + id,
          width: '80%',
          contentStyle: { overflow: 'auto' },
          baseZIndex: 10000,
          maximizable: true,
          data: { id: id, from: 'recievedRequests' },
        });
  
        // Handle the closing event of the dialog
        this.ref.onClose.subscribe((data) => {
          console.log('================> Data : ', data);
        });
      } else {
        // Check if hrSanctionComponent is defined and show it
        this.hrSanctionComponent?.show(id, employeeId, this.currentSanctionRequest.validate);
      }
    });
    // if(! this.isSuperOrAdmin){
    //   this.ref = this.dialogService.open(DetailsSanctionComponent , {
    //     header: 'demande de Sanction N° ' + id ,
    //     width: '80%',
    //     contentStyle: { overflow: 'auto' },
    //     baseZIndex: 10000,
    //     maximizable: true,
    //     data: { id : id ,
    //       from : 'recievedRequests'
    //     }});


    //     this.ref.onClose.subscribe((data ) => {
    //       console.log("================> Data : ", data);
    //     });
    // }
    // else{
    //   this.hrSanctionComponent?.show(id , employeeId, this.currentSanctionRequest.validate);
    // }
    
    }

    
    refresh(){

      this.ngOnInit();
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
      
      if(parts[1] == '0') 
        return 100 ; 
      return parseInt(parts[0]) / parseInt(parts[1]) * 100;

    }

    getStatusSeverity(status:any ) {
      var label = this.isSuperOrAdmin ? this.getSatutsLabelGlob(status) :this.getSatutsLabel(status)
      switch (label) {
          case 'Rejetée':
              return 'danger';
          case 'En attente':
              return 'warning'; 
          case 'Validée':
              return 'success';
          case 'Manquée':
            return 'secondary';
          default : 
              return 'secondary' ;
      }
    }
  
    getSatutsLabel(status:any ) {
      if(status){
        switch (status.status) {
              case false:
                  return 'Rejetée';
      
              case true:
                  return 'Validée';
              case null :
                  return 'Manquée';
              default : 
                  return 'En attente' ;
            }
      }
      return 'En attente';
    }

    getSatutsLabelGlob(status:any) {
      switch (status) {
            case false:
                return 'Rejetée';
            case true:
                return 'Validée';
            case null :
                return 'En attente' ;
            default : 
                return 'En attente' ;
          }
    }

    isProcessed(requestId : number){
        if( this.nonValidatedRequests.some( request => request.id === requestId ) )
            return false;
        return true;
    }

}
