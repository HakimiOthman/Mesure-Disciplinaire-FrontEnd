import { Component, ViewChild } from '@angular/core';
import { Employee } from 'src/app/models/employee';
import { Table } from 'primeng/table';
import { EmployeeService } from 'src/app/services/employee.service';
import { ConfirmationService, MessageService } from 'primeng/api';
import { DialogService, DynamicDialogModule, DynamicDialogRef } from 'primeng/dynamicdialog';
import { DetailsEmployeeComponent } from '../details-employee/details-employee.component';
import { FilePondComponent } from 'ngx-filepond';
import { FilePondOptions } from "filepond";
import * as XLSX from 'xlsx';
import { generatePassword } from 'src/app/helpers/functions';
import { AddUser } from 'src/app/models/add-user';
import { UserService } from 'src/app/services/user.service';
import * as FileSaver from 'file-saver';
import { AuthService } from 'src/app/services/auth.service';

@Component({
  selector: 'app-employeemanagement',
  templateUrl: './employeemanagement.component.html',
  styleUrls: ['./employeemanagement.component.css'],
  providers: [ConfirmationService, DialogService, MessageService]
})
export class EmployeemanagementComponent {
  @ViewChild("myPond") myPond?: FilePondComponent;
  loading: boolean = false;
  employees: Employee[] = [];
  supervisors: Employee[] = [];
  statuses: any[] = [];
  ref: DynamicDialogRef | undefined;
  isUploaded: boolean = false;
  baseUrl = 'https://localhost:7155/'
  pondOptions: FilePondOptions = {
    allowMultiple: true,
    labelIdle: "Importer les fichiers excel ...",
    credits: false,
  };
  pondFiles: FilePondOptions["files"] = [

  ];

  constructor(private authService: AuthService, private userService: UserService, private employeeService: EmployeeService, private confirmationService: ConfirmationService, public dialogService: DialogService, private messageService: MessageService) { }
  ngOnInit() {
    this.statuses = [
      { label: 'Suspendu', value: 'Suspendu' },
      { label: 'Actif', value: 'Actif' },
      { label: 'Licencié', value: 'Licencié' },
      { label: 'Retraité ', value: 'Retraité ' }
    ];
    this.loadEmployees();
  }

  async loadEmployees() {
    this.loading = true;
    const userRole = this.authService.getUserRole();
    const userBU = this.authService.getUserBU();
    await this.employeeService.getEmployeesBasedOnRole(userRole, userBU).subscribe((employees: Employee[]) => {
      this.employees = employees;
      this.employees = this.employees.sort((a: any, b: any) => {
        const dateA = new Date(a.creationDate).getTime();
        const dateB = new Date(b.creationDate).getTime();
        return dateB - dateA;
      });
      console.log('employees : ', this.employees)
      this.loading = false;
    });
  }
  getSeverity(status: any) {
    switch (status) {
      case 'Marié':
        return 'bg-danger';

      case 'Célibataire':
        return 'bg-success';

      case 'Divorcé':
        return 'bg-light-primary text-muted';

      case 'Veuve':
        return 'bg-warning';
      default:
        return 'primary';
    }
  }

  clear(table: Table) {
    table.clear();
  }



  confirm1(event: Event, id: string) {
    console.log('data')
    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: 'Are you sure you want to proceed?',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.employeeService.deleteEmployee(id).subscribe((data) => {
          console.log('data', data)
          this.messageService.add({ severity: 'success', summary: 'Effectué', detail: "L'utilisateur a été supprimer difinitivement ", life: 3000 });
          this.loadEmployees();

        }, (error) => {
          console.log(error)

          this.messageService.add({ severity: 'error', summary: 'Erreur', detail: "Une erreur est survenue lors de l'exécution de l'opération. ", life: 3000 });
        });
      }
    });
  }

  show(id: string, last_Name: string, first_Name: string) {
    console.log(id)
    this.ref = this.dialogService.open(DetailsEmployeeComponent, {
      header: last_Name + ' ' + first_Name,
      width: '65vw',
      contentStyle: { overflow: 'auto' },
      data: { id: id }
    });
  }

  exportExcel() {
    import('xlsx').then((xlsx) => {
      const worksheet = xlsx.utils.json_to_sheet(this.employees);
      const workbook = { Sheets: { data: worksheet }, SheetNames: ['data'] };
      const excelBuffer: any = xlsx.write(workbook, { bookType: 'xlsx', type: 'array' });
      this.saveAsExcelFile(excelBuffer, 'products');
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
  // File Handling : 
  // ==> File Pond 
  pondHandleAddFile(event: any) {
    this.pondFiles?.push(event.file.file);
    this.isUploaded = true;
  }

  isArabicFile(string: string) {
    const arabicRegex = /^[\u0600-\u06FF\s]+$/;
    return arabicRegex.test(string);
  }

  // Fetch File  : 
  async importEmployees() {
    if (this.pondFiles && this.pondFiles.length > 0) {
      for (var file of this.pondFiles) {
        file = file as File;
        const filename = (file instanceof File) ? file.name : 'sans nom';
        const reader = new FileReader();
        reader.onload = async (e) => {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          //console.log("data ", data)
          const workbook = XLSX.read(data, { type: 'array' });
          //console.log("workbook ", workbook)
          const sheetName = workbook.SheetNames[0]; // Assuming only one sheet
          //console.log("sheetName ", sheetName)
          const worksheet = workbook.Sheets[sheetName];
          // console.log("worksheet", worksheet)
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as string[][];
          //console.log("jsonData",jsonData)
          const isArabicFile = this.isArabicFile(jsonData[0][0]);
          jsonData.splice(0, 1);

          if (isArabicFile) {
            const users = jsonData.filter((row: any) => row.length > 0)
              .map((element: any) => ({
                id: element[0],
                first_Name: element[1],
                last_Name: element[2],
                address: element[3]
              }))
            // console.log(users)
            const withErrors = await this.employeeService.addMultiEmployeeArabicInfo(users)
            if (!withErrors) {
              this.messageService.add({ key: 'user', severity: 'success', summary: "importé avec succés", life: 3000, detail: "Voir la liste des informations des utilisateurs en arabe a été ajouté" });
            } else {
              this.messageService.add({ key: 'file', severity: 'error', summary: "Importation avec erreur", life: 3000, detail: "Quelques informations n'ont pas été importés, vérifiez les données du fichier " + filename + " et réessayez" });
            }
          } else {
            const employees = jsonData
              .filter((row: any) => row.length > 0)
              .map((element: any) => ({
                id: element[0],
                cin: element[1] ?? '',
                gender: element[2] ?? '',
                last_Name: element[3] ?? '',
                first_Name: element[4] ?? '',
                address: element[5] ?? '',
                tel: element[6]?.toString() ?? '',
                position: element[7] ?? '',
                site: element[8] ?? '',
                department: element[9] ?? '',
                business_Unit: element[10] ?? '',
                segment: element[11] ?? '',
                local_Job_Title: element[12] ?? '',
                hiring_Date: element[13] ? new Date(element[13]) : new Date(),
                email: element[14] ?? '',
                password: element[15] ?? '',
                status: element[16] ?? '',
                supervisorId: element[17] ?? '',
                withAccount: element[18] ?? false,
                account_status: element[19] ?? '',
                role: element[20] ?? '',
                birth_date:element[21] ?? ''
              })) as Employee[];


            console.log(employees);
            //modifier
            if (employees.length > 0) {
              console.log(employees);

              try {
                // Await the promise to get the actual boolean result
                const success = await this.employeeService.addMultiEmployees(employees);

                if (success) {
                  this.messageService.add({
                    key: 'user',
                    severity: 'success',
                    summary: "Importé avec succès",
                    life: 3000,
                    detail: "Voir la liste des utilisateurs pour plus de détails"
                  });
                } else {
                  this.messageService.add({
                    key: 'file',
                    severity: 'error',
                    summary: "Importation avec erreur",
                    life: 3000,
                    detail: "Quelques utilisateurs n'ont pas été importés, vérifiez les données du fichier " + filename + " et réessayez"
                  });
                }
                this.ngOnInit();
              } catch (error) {
                console.error("Error importing users:", error);
                this.messageService.add({
                  key: 'file',
                  severity: 'error',
                  summary: "Erreur d'importation",
                  life: 3000,
                  detail: "Une erreur s'est produite lors de l'importation"
                });
              }
            } else {
              this.messageService.add({
                key: 'file',
                severity: 'warn',
                summary: "Aucun employer n'a été importé",
                life: 3000,
                detail: "Vérifiez les données du fichier " + filename + " et réessayez"
              });
            }
          }

        };
        reader.readAsArrayBuffer(file);

      }
    }
    else {
      this.messageService.add({ key: 'file', severity: 'warn', summary: "Aucun fichier n'a été importé", life: 3000, detail: "Veuillez importer un fichier excel contenant les données des utilisateurs" });
    }
  }

}
