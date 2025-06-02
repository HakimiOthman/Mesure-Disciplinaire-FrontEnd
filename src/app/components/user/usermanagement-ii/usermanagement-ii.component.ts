// usermanagement-ii.component.ts
import { Component, ViewChild, Renderer2 } from '@angular/core';
import { UserService } from '../../../services/user.service';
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
  providers: [ConfirmationService, DialogService, MessageService]
})
export class UsermanagementIIComponent {
  data: any = [];
  loading: boolean = true;
  currentUser?: any;
  isActive?: boolean;
  deletedUser?: string;
  searchValue: string = '';
  something: any;
  representatives!: any[];
  statuses!: any[];
  departments!: any[];
  activityValues: number[] = [0, 100];
  importationResult: string = '';
  isUploaded: boolean = false;
  ref: DynamicDialogRef | undefined;
  visible?: boolean;
  profiles: { [key: string]: any } = {
    "superadmin": { value: "Super Administrateur", color: "danger" },
    "admin": { value: "Administrateur", color: "warning" },
    "chief": { value: "Chef", color: "success" },
    "guest": { value: "Invité", color: "info" },
  };

  public files: NgxFileDropEntry[] = [];

  constructor(
    private authService: AuthService,
    private userService: UserService,
    private router: Router,
    private messageService: MessageService,
    private renderer: Renderer2,
    private confirmationService: ConfirmationService,
    public dialogService: DialogService
  ) { }

  ngOnInit() {
    this.loadUsers();
    this.initializeDropdowns();
  }

  loadUsers() {
    this.userService.getUsers().subscribe({
      next: (response) => {
        console.log('API Response:', response);

        // Ensure response is an array
        const usersArray = Array.isArray(response) ? response : [response];

        // Map the response to include both User and Employee data
        this.data = usersArray.map((user: any) => {
          return {
            // User properties
            id: user.id,
            role: user.role,
            account_Status: user.account_Status,
            creationDate: user.creationDate,
            employeeId: user.employeeId,

            // Employee properties (accessed via the Employee navigation property)
            employeeName: user.employee ?
              `${user.employee.first_Name} ${user.employee.last_Name}` : 'N/A',
            firstName: user.employee?.first_Name || '',
            lastName: user.employee?.last_Name || '',
            department: user.employee?.department || '',
            email: user.employee?.email || '',
            position: user.employee?.position || '',
            tel: user.employee?.tel || '',
            address: user.employee?.address || '',
            cin: user.employee?.cin || '',
            gender: user.employee?.gender || '',
            site: user.employee?.site || '',
            business_Unit: user.employee?.business_Unit || '',
            hiring_Date: user.employee?.hiring_Date || '',
            // contract_Type: user.employee?.contract_Type || '',
            local_Job_Title: user.employee?.local_Job_Title || '',
            segment: user.employee?.segment || ''
          };
        });

        // Sort by creation date (newest first)
        this.data = this.data.sort((a: any, b: any) => {
          const dateA = new Date(a.creationDate).getTime();
          const dateB = new Date(b.creationDate).getTime();
          return dateB - dateA;
        });

        // Add CSS class for account status
        this.data = this.data.map((element: any) => {
          let status_bg = '';
          switch (element.account_Status) {
            case 'Inactive':
              status_bg = 'bg-light-primary text-muted';
              break;
            case 'Active':
              status_bg = 'bg-success';
              break;
            case 'Supprimé':
              status_bg = 'bg-danger';
              break;
            case 'Bloqué':
              status_bg = 'bg-warning';
              break;
            default:
              status_bg = '';
          }
          return { ...element, status_bg };
        });

        // Add row numbers
        this.data.forEach((element: any, i: number) => {
          element.num = i + 1;
        });

        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading users:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: 'Erreur lors du chargement des utilisateurs'
        });
        this.loading = false;
      }
    });
  }

  initializeDropdowns() {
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
    var exportedData: AddUserWithoutPassword[] = this.data.map(({ password, ...rest }: { password: string }) => rest)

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
    const data: Blob = new Blob([buffer], { type: EXCEL_TYPE });
    FileSaver.saveAs(data, fileName + '_export_' + new Date().getTime() + EXCEL_EXTENSION);
  }

  // Actions
  deleteUser(id: string) {
    this.userService.deleteUser(id).subscribe({
      next: (response) => {
        this.loadUsers(); // Reload instead of window.location.reload()
      },
      error: (error) => {
        console.error('Error deleting user:', error);
      }
    });
  }

  deleteCallback(id: string) {
    this.deletedUser = id;
  }

  test(eventdata: any) {
    this.deleteUser(this.deletedUser as string);
  }

  updateUser(id: string) {
    this.router.navigate(['/dashboard/update-user/', id]);
  }

  async defineUser(user: AddUser) {
    this.currentUser = user;
    this.isActive = user.account_Status == 'Active' ? true : false;
    this.visible = true;
  }

  show(id: string, last_Name: string, first_Name: string) {
    this.ref = this.dialogService.open(DetailsUserComponent, {
      width: '65vw',
      contentStyle: { overflow: 'auto' },
      data: { id: id }
    });
  }

  confirm1(event: Event, id: string) {
    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: 'Are you sure you want to proceed?',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.userService.removeUser(id).subscribe({
          next: (response) => {
            this.messageService.add({
              severity: 'success',
              summary: 'Supprimé',
              detail: "L'utilisateur a été supprimé ! "
            });
            this.loadUsers();
          },
          error: (error) => {
            console.error('Error removing user:', error);
          }
        });
      }
    });
  }

  downloadExample(): string {
    const link = this.renderer.createElement('a');
    link.setAttribute('href', '../../../assets/filesfiles/Example.xlsx');
    link.setAttribute('download', 'Example.xlsx');
    link.click();
    link.remove();
    return 'assets/files/Example.xlsx';
  }

  // Table manipulation
  clear(table: Table) {
    table.clear();
  }

  getSeverity(role: any) {
    switch (role) {
      case 'superadmin':
        return 'danger';
      case 'admin':
        return 'warning';
      case 'chief':
        return 'success';
      case 'guest':
        return 'info';
      default:
        return 'info';
    }
  }

  showDialog() {
    this.visible = true;
  }

  // User account validation
  confirmUser(event: Event) {
    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: 'Do you want to delete this record?',
      icon: 'pi pi-info-circle',
      acceptButtonStyleClass: 'p-button-success p-button-sm',
      accept: () => {
        this.verifyAccount();
        this.messageService.add({
          severity: 'info',
          summary: 'Confirmed',
          detail: 'Record deleted',
          life: 3000
        });
        this.loadUsers();
      },
      reject: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Rejected',
          detail: 'You have rejected',
          life: 3000
        });
      }
    });
  }

  verifyAccount() {
    if (this.currentUser) {
      this.userService.verifyAccount(this.currentUser.id).subscribe({
        next: (response) => {
          console.log('Account verified:', response);
        },
        error: (error) => {
          console.error('Error verifying account:', error);
        }
      });
    }
  }
}