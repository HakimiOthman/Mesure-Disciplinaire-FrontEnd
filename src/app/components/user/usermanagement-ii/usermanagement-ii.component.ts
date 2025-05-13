import { Component, ViewChild, Renderer2 } from '@angular/core';
import {UserService}  from '../../../services/user.service';
import { Router } from '@angular/router';
import { AddUser } from 'src/app/models/add-user';
import { NgxFileDropEntry, FileSystemFileEntry, FileSystemDirectoryEntry } from 'ngx-file-drop';
import * as XLSX from 'xlsx';
import { generatePassword } from 'src/app/helpers/functions';
import { Table } from 'primeng/table';
import { FilePondComponent } from "ngx-filepond";
import { FilePondFile, FilePondOptions } from "filepond";
import * as FileSaver from 'file-saver';
import { ConfirmationService, MessageService } from 'primeng/api';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { DetailsUserComponent } from '../details-user/details-user.component';
import { AuthService } from 'src/app/services/auth.service';

@Component({
  selector: 'app-usermanagement-ii',
  templateUrl: './usermanagement-ii.component.html',
  styleUrls: ['./usermanagement-ii.component.css'],
  providers: [ConfirmationService, DialogService,MessageService]
})
export class UsermanagementIIComponent {
  data : any= []; 
  loading : boolean = true;
  currentUser? : AddUser;
  isActive? : boolean ;
  deletedUser?: string;
  searchValue: string = '';
  something: any;
  representatives!: any[];
  statuses!: any[];
  departments!: any[];
  activityValues: number[] = [0, 100];
  importationResult : string = ''; 
  isUploaded : boolean = false ; 
  ref: DynamicDialogRef | undefined;
  visible?: boolean;
  profiles: { [key:string] : any } = {
    "superadmin" :{ value: "Super Administrateur", color: "danger"},
    "admin" :{ value: "Administrateur", color: "warning"},
    "chief" :{ value: "Chef", color: "success"},
    "guest" :{ value: "Invité", color: "info"},
  };


  public files: NgxFileDropEntry[] = [];

  constructor(private authService : AuthService  ,private userService : UserService, private router : Router, private messageService: MessageService, private renderer: Renderer2,  private confirmationService: ConfirmationService, public dialogService: DialogService ) { }

  ngOnInit() {
    const userRole = this.authService.getUserRole();
    const userBU = this.authService.getUserBU();
    // console.log("user role", userRole)
    // console.log("user BU", userBU)
    this.userService.getUsersBasedOnRole(userRole, userBU).subscribe(
        (response) => {
          //console.log("response",response)
          this.data = response;
          this.data = this.data.sort((a: any, b: any) => {
            const dateA = new Date(a.creationDate).getTime();
            const dateB = new Date(b.creationDate).getTime();
            return dateB - dateA;
          });
          this.data = this.data.map((element : any ) => {
            if( element.account_Status == 'Inactive')
              return { ...element , status_bg: 'bg-light-primary text-muted'}
            else if (element.account_Status == 'Active')
              return { ...element , status_bg: 'bg-success'}
            else if (element.account_Status == 'Supprimé')
              return { ...element , status_bg: 'bg-danger'}
            else if (element.account_Status == 'Bloqué')
              return { ...element , status_bg: 'bg-warning'}
            else
              return element;
          });
          for (let i = 0; i < this.data.length; i++) {
            this.data[i].num = i + 1;
         }
         this.loading = false;
        },
        (error) => {
          console.log(error);
        }
      );
  
    this.statuses = [
      { label: 'Active', value: 'Active' },
      { label: 'Inactive', value: 'Inactive' },
      { label: 'Supprimé', value: 'Supprimé' },
      { label: 'Bloqué', value: 'Bloqué' }
      ];

    this.departments = [
      { label: 'IT', value: 'IT' },
      { label: 'HR', value: 'Ressources Humaines' },
      { label: 'Finance', value: 'Finance' },
      { label: 'Admin', value: 'Admin' },
      { label: 'QT', value: 'Qualité' },
      { label: 'LOG', value: 'Logistique' },
    ];
  }

  exportExcel() {
    type AddUserWithoutPassword = Omit<AddUser, 'password'>;
    var exportedData: AddUserWithoutPassword[]= this.data.map(({ password, ...rest} : {password:string})=> rest)
    // console.log(exportedData)
    import('xlsx').then((xlsx) => {
        const worksheet = xlsx.utils.json_to_sheet(exportedData);
        const workbook = { Sheets: { data: worksheet }, SheetNames: ['data'] };
        const excelBuffer: any = xlsx.write(workbook, { bookType: 'xlsx', type: 'array' });
        this.saveAsExcelFile(excelBuffer, 'Users');
    });
}
  saveAsExcelFile(buffer: any, fileName: string): void {
    let EXCEL_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8';
    let EXCEL_EXTENSION = '.xlsx';
    const data: Blob = new Blob([buffer], {
        type: EXCEL_TYPE
    });
    FileSaver.saveAs(data, fileName + '_export_' + new Date().getTime() + EXCEL_EXTENSION);
  }
  // Actions
  deleteUser(id : string){
    this.userService.deleteUser(id).subscribe(
      (response) => {
        window.location.reload();
      },(error) => {
        console.log(error)
      }); 
  }
  deleteCallback(id: string){
    this.deletedUser = id;
  }
  test(eventdata: any){
    this.deleteUser(this.deletedUser as string)
  }
  updateUser(id: string){
    this.router.navigate(['/dashboard/update-user/', id])
  }

  async defineUser(user: AddUser){
    this.currentUser = user; 
    this.isActive = user.account_Status == 'Active' ? true : false;
    this.visible = true;
  }

  show(id : string, last_Name: string, first_Name: string) {
    // console.log(" ===========> Id : ",id)
    this.ref = this.dialogService.open(DetailsUserComponent, {
        //header: last_Name + ' ' + first_Name,
        width: '65vw',
        contentStyle: { overflow: 'auto' },
        data: { id : id}
    });
  }
  confirm1(event: Event, id: string) {
    this.confirmationService.confirm({
        target: event.target as EventTarget,
        message: 'Are you sure you want to proceed?',
        icon: 'pi pi-exclamation-triangle',
        accept: () => {
          this.userService.removeUser(id).subscribe(
            response => {
              this.messageService.add({ severity: 'success', summary: 'Supprimé', detail: "L'utilisateur a été supprimé ! " });
              this.ngOnInit()
            },error => {
              console.log(' error ' ,error)
            });
          }
        });
      }

  // Download example file 
  downloadExample() : string{
    // console.log("download file")
    const link = this.renderer.createElement('a');
    link.setAttribute('href', '../../../assets/filesfiles/Example.xlsx');
    link.setAttribute('download', 'Example.xlsx');
    link.click();
    link.remove();
    return 'assets/files/Example.xlsx'; 
   }
    



  // table manupilation
  clear(table: Table) {
    table.clear();
  }
  getSeverity(role:any ) {
    switch (role) {
        case 'superadmin':
            return 'danger';

        case 'admin':
            return 'warning';

        case 'chief':
            return 'success';

        case 'guest':
            return 'info';
        default : 
            return 'info' ;
    }
  }
  showDialog(){
    this.visible = true;
  }

  // User account validation  : 
  confirmUser(event: Event) {
    this.confirmationService.confirm({
        target: event.target as EventTarget,
        message: 'Do you want to delete this record?',
        icon: 'pi pi-info-circle',
        acceptButtonStyleClass: 'p-button-success p-button-sm',
        accept: () => {
            this.verifyAccount()
            this.messageService.add({ severity: 'info', summary: 'Confirmed', detail: 'Record deleted', life: 3000 });
            window.location.reload()
          },
        reject: () => {
            this.messageService.add({ severity: 'error', summary: 'Rejected', detail: 'You have rejected', life: 3000 });
        }
      });
  }

  verifyAccount(){
    if(this.currentUser){
      this.userService.verifyAccount(this.currentUser.id).subscribe( (response) => {
        // console.log(response);
      }, (error) => {
        console.log(error);
      });
    }
  }
}
