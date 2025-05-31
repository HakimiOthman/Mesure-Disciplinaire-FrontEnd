import { Component, ViewChild } from '@angular/core';
import { Validators, FormGroup, FormControl } from '@angular/forms';
import { generatePassword } from 'src/app/helpers/functions';
import { ConfirmationService, MessageService } from 'primeng/api';
import { Router } from '@angular/router';
import { UserService } from 'src/app/services/user.service';
import { Employee } from 'src/app/models/employee';
import { AddUser } from 'src/app/models/add-user';
import { EmployeeService } from 'src/app/services/employee.service';
import { HttpClient } from '@angular/common/http';
import { AddEmployeeWithAccountPayload } from 'src/app/models/AddEmployeeWithAccountPayload';


@Component({
  selector: 'app-add-employee',
  templateUrl: './add-employee.component.html',
  styleUrls: ['./add-employee.component.css'],
  providers: [MessageService, ConfirmationService]
})
export class AddEmployeeComponent {
  password_test: string = '';
  photo?: File;
  @ViewChild('myPond') myPond: any;
  employees: Employee[] = []; // list of user who could be supervisro
  users: AddUser[] = [];
  filtredEmployees: Employee[] = []; // auto complite list after filtration
  selectedCountry: any;

  pondOptions = {
    class: 'my-filepond',
    multiple: false,
    //acceptedFileTypes: ['image/jpeg, image/png, image/jpg'],
    labelIdle: `Drag & Drop your picture or <span class="filepond--label-action">Browse</span>`,
    allowImagePreview: true,
    allowImageCrop: true,
    allowImageEdit: true,
    allowImageResize: true,
    allowImageTransform: true,
    allowReplace: true,
    allowImageExifOrientation: true,
    checkValidity: true,
    maxFiles: 1,
    imagePreviewHeight: 170,
    imageCropAspectRatio: '1:1',
    imageResizeTargetWidth: 200,
    imageResizeTargetHeight: 200,
    stylePanelLayout: "compact circle",
    styleLoadIndicatorPosition: "center bottom",
    styleProgressIndicatorPosition: "center bottom",
    styleButtonProcessItemPosition: "center bottom",
    styleButtonRemoveItemPosition: "center bottom"
  };


  pondHandleInit() {
    console.log('FilePond has initialised', this.myPond);
  }

  pondHandleAddFile(event: any) {
    this.photo = event.file.file;
  }

  addEmployeeForm: FormGroup = new FormGroup({
    id: new FormControl('', [Validators.required, Validators.pattern(/^te.*/i)]),
    cin: new FormControl('', [Validators.required, Validators.pattern(/^[A-Za-z]{1,2}\d{6,}$/)]),
    gender: new FormControl('Femme', [Validators.required]),
    last_Name: new FormControl('', [Validators.required, Validators.pattern(/^[a-zA-Z\s]*$/)]),
    first_Name: new FormControl('', [Validators.required, Validators.pattern(/^[a-zA-Z\s]*$/)]),
    address: new FormControl('', [Validators.required]),
    tel: new FormControl('212', [Validators.required, Validators.pattern(/^[0-9]{8,}$/)]),
    status: new FormControl('Célibataire', [Validators.required]),
    position: new FormControl('Directeur général', [Validators.required]),
    site: new FormControl('TACI', [Validators.required]),
    department: new FormControl('Production', [Validators.required]),
    business_Unit: new FormControl('Business Unite I', [Validators.required]),
    segment: new FormControl('SI', [Validators.required]),
    local_Job_Title: new FormControl('TPLI', [Validators.required]),
    hiring_Date: new FormControl("2024-05-15", [Validators.required]),
    birth_date: new FormControl("2024-05-15", [Validators.required]),
    supervisor: new FormControl<object | null | string>(null),
    supervisorId: new FormControl<null | string>(null),
    // contract_type: new FormControl('', [Validators.required]),
    withAccount: new FormControl(false),
    accountInfo: new FormGroup({
      email: new FormControl('', [Validators.required, Validators.pattern(/.+@te\.com$/)]),
      account_status: new FormControl('Active', [Validators.required]),
      password: new FormControl(this.password_test, [Validators.required, Validators.pattern(/^(?=.*[a-zA-Z])(?=.*\d).{8,}$/)]),
      role: new FormControl('guest', [Validators.required]),
      send: new FormControl(true, [Validators.required])
    })
  })

  constructor(private userService: UserService, private router: Router, private employeeService: EmployeeService,
    private confirmationService: ConfirmationService, private messageService: MessageService, private http: HttpClient) {
    this.addEmployeeForm.get('withAccount')!.valueChanges.subscribe(value => {
      const accountInfoGroup = this.addEmployeeForm.get('accountInfo') as FormGroup;
      if (value) {
        accountInfoGroup.enable();
      } else {
        accountInfoGroup.disable();
      }
    });
    this.addEmployeeForm.get('accountInfo')!.disable();
  }

  async ngOnInit() {
    await this.employeeService.getEmployees().subscribe((employees: Employee[]) => {
      this.employees = employees
    });
  }
  get accountInfo() {
    return this.addEmployeeForm.get('accountInfo') as FormGroup;
  }

  get otherControl(): FormGroup {
    const controls = { ...this.addEmployeeForm.controls };
    delete controls['accountInfo'];
    return new FormGroup(controls);
  }
  confirm(event: Event) {
    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: 'Are you sure that you want to proceed?',
      icon: 'ti ti-check',
      accept: () => {
        this.submit();
      }
    });
  }
  // async addEmployee() {
  //   await this.employeeService.addEmployee(this.addEmployeeForm.value.employee).subscribe((response) => {
  //     this.messageService.add({ severity: 'success', summary: 'Operation Reussie', detail: 'Le Compte a été ajouter' });
  //     this.router.navigate(['/dashboard/employee-management']);
  //   }, (error) => {
  //     if (error.status == 409)
  //       this.messageService.add({ severity: 'error', summary: 'Erreur', detail: error.error.message })
  //     else
  //       this.messageService.add({ severity: 'error', summary: 'Erreur', detail: "Une erreur s'est produite, veuillez réessayer" })
  //   })
  // }
  // submit() {
  //   if (this.addEmployeeForm.invalid) {
  //     this.messageService.add({ severity: 'error', summary: 'Rejeté', detail: 'Veuillez vérifier les champs' });
  //     return;
  //   }

  //   const { accountInfo, ...rest } = this.addEmployeeForm.value;
  //   const withAccount = this.addEmployeeForm.get('withAccount')!.value;
  //   const employee: Employee = {
  //     ...rest,
  //     email: withAccount ? accountInfo.email : '',
  //     supervisorId: rest.supervisor.id ?? null
  //   };
  //   const user: AddUser = {
  //     ...rest,
  //     supervisorId: rest.supervisor.id ?? employee.id,
  //     email: withAccount ? accountInfo.email : '',
  //     password: withAccount ? accountInfo.password : '',
  //     account_status: withAccount ? accountInfo.account_Status : '',
  //     role: withAccount ? accountInfo.role : '',
  //   };
  //   const payload = {
  //     userData: user,
  //     employeeData: employee
  //   }
  //   this.employeeService.addFullEmployeeWithAccount(payload).subscribe(
  //     (response) => {
  //       setTimeout(() => {
  //         this.messageService.add({
  //           severity: 'success',
  //           summary: 'Succès',
  //           detail: "L'employé a été ajouté avec succès"
  //         });
  //       }, 1000);
  //       this.router.navigate(['/dashboard/employee-management']);
  //     },
  //     (error) => {
  //       console.error(error);
  //       this.messageService.add({
  //         severity: 'error',
  //         summary: 'Erreur',
  //         detail: error?.error?.error ?? 'Échec de l’ajout de l’employé'
  //       });
  //     }
  //   );
  // }
submit() {
  if (this.otherControl.invalid) {
    this.messageService.add({ severity: 'error', summary: 'Rejeté', detail: 'Veuillez vérifier les champs' });
    return;
  }

  const { accountInfo, ...rest } = this.addEmployeeForm.value;
  const withAccount = this.addEmployeeForm.get('withAccount')!.value;
  const send = accountInfo?.send ?? false;
  const supervisor = this.addEmployeeForm.get('supervisor')!.value;

  console.log("=== FORM DEBUG ===");
  console.log("Form value:", this.addEmployeeForm.value);
  console.log("WithAccount:", withAccount);
  console.log("Send:", send);
  console.log("AccountInfo:", accountInfo);
  console.log("Supervisor:", supervisor);

  // Prepare employee object - FIX PROPERTY NAMES
  const employee: Employee = {
    ...rest,
    email: withAccount ? accountInfo?.email || '' : rest.email || '',
    supervisorId: supervisor?.id || '',
    withAccount: withAccount,
    // Fix: Use Birth_Date instead of birth_date
    Hiring_Date: rest.hiring_Date ? new Date(rest.hiring_Date) : new Date(),
    Birth_Date: rest.birth_date ? new Date(rest.birth_date) : new Date(),
    supervisor: supervisor || null
  };

  // Check if we need to create just the employee or both
  if (!withAccount) {
    console.log("Creating employee only:", employee);
    // CASE 1: Only employee
    this.employeeService.addEmployee(employee).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Employé ajouté',
          detail: "L'employé est ajouté avec succès"
        });
        this.router.navigate(['/dashboard/employee-management']);
      },
      error: (err) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: "Échec de l'ajout de l'employé. Vérifiez les données." 
        });
        console.error(err);
      }
    });
  } else if (withAccount && send && !this.accountInfo.invalid) {
    // Prepare user object - FIX PROPERTY NAMES
    const user: AddUser = {
      ...rest,
      supervisorId: supervisor?.id || '',
      email: accountInfo?.email || '',
      password: accountInfo?.password || '',
      account_status: accountInfo?.account_status || '',
      role: accountInfo?.role || '',
      // Fix: Use Pascal case property names
      Hiring_Date: rest.hiring_Date ? new Date(rest.hiring_Date) : new Date(),
      Birth_Date: rest.birth_date ? new Date(rest.birth_date) : new Date(),
      Creation_Date: new Date(),
      photo: null as any
    };

    const payload: AddEmployeeWithAccountPayload = {
      employeeData: employee,
      userData: user
    };

    console.log("=== PAYLOAD DEBUG ===");
    console.log("Employee data:", employee);
    console.log("User data:", user);
    console.log("Full payload:", payload);

    // CASE 2: Employee + Account
    this.employeeService.addFullEmployeeWithAccount(payload).subscribe({
      next: (response) => {
        console.log("Success response:", response);
        setTimeout(() => {
          this.messageService.add({
            severity: 'success',
            summary: 'Succès',
            detail: "L'employé et le compte ont été ajoutés avec succès"
          });
        }, 1000);
        this.router.navigate(['/dashboard/employee-management']);
      },
      error: (error) => {
        console.error("Full error object:", error);
        console.error("Error response:", error.error);
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: error?.error?.error ?? "Échec de l'ajout de l'employé et du compte"
        });
      }
    });
  } else {
    console.log("Conditions not met:");
    console.log("withAccount:", withAccount);
    console.log("send:", send);
    console.log("accountInfo.invalid:", this.accountInfo.invalid);
  }
}
  // submit() {
  //   if (this.otherControl.invalid) {
  //     this.messageService.add({ severity: 'error', summary: 'Rejeté', detail: 'Veuillez vérifier les champs' });
  //     return;
  //   }

  //   const { accountInfo, ...rest } = this.addEmployeeForm.value;
  //   const withAccount = this.addEmployeeForm.get('withAccount')!.value;
  //   const send = accountInfo?.send ?? false;
  //   const supervisor = this.addEmployeeForm.get('supervisor')!.value;
  //   console.log("this is the supervisor");
  //   console.log(supervisor);
  //   // Step 1: Add employee
  //   // Prepare employee and user objects first
  //   const employee: Employee = {
  //     ...rest,
  //     email: withAccount ? accountInfo.email : '',
  //     supervisorId: supervisor.id
  //   };

  //   const user: AddUser = {
  //     ...rest,
  //     supervisorId: supervisor.id,
  //     email: withAccount ? accountInfo.email : '',
  //     password: withAccount ? accountInfo.password : '',
  //     account_status: withAccount ? accountInfo.account_Status : '',
  //     role: withAccount ? accountInfo.role : '',
  //   };

  //   const payload: AddEmployeeWithAccountPayload = {
  //     employeeData: employee,
  //     userData: user
  //   };

  //   // Check if we need to create just the employee or both
  //   if (!withAccount) {
  //     console.log(employee);
  //     // CASE 1: Only employee
  //     this.employeeService.addEmployee(employee).subscribe({
  //       next: () => {
  //         this.messageService.add({ severity: 'success', summary: 'Employé ajouté', detail: "L'employé est ajouté avec succès" });
  //         this.router.navigate(['/dashboard/employee-management']);
  //       },
  //       error: (err) => {
  //         this.messageService.add({ severity: 'error', summary: 'Erreur', detail: 'Échec de l’ajout de l’employé. Vérifiez les données.' });
  //         console.error(err);
  //       }
  //     });
  //   } else if (withAccount && send && !this.accountInfo.invalid) {
  //     // CASE 2: Employee + Account
  //     this.employeeService.addFullEmployeeWithAccount(payload).subscribe({
  //       next: () => {
  //         setTimeout(() => {
  //           this.messageService.add({
  //             severity: 'success',
  //             summary: 'Succès',
  //             detail: "L'employé et le compte ont été ajoutés avec succès"
  //           });
  //         }, 1000);
  //         this.router.navigate(['/dashboard/employee-management']);
  //       },
  //       error: (error) => {
  //         console.error(error);
  //         this.messageService.add({
  //           severity: 'error',
  //           summary: 'Erreur',
  //           detail: error?.error?.error ?? 'Échec de l’ajout de l’employé et du compte'
  //         });
  //       }
  //     });
  //   }

  // }


  // generate password
  generatePassword(length: number) {
    this.password_test = generatePassword(length);
    this.accountInfo.controls['password'].setValue(this.password_test);
  }

  // autocomplete supervisor's field 
  filterEmployee(event: any) {
    let filtered: any[] = [];
    let query = event.query;

    for (let i = 0; i < this.employees.length; i++) {
      let employee = this.employees[i];
      if (employee.last_Name.toLowerCase().indexOf(query.toLowerCase()) == 0
        || employee.first_Name.toLowerCase().indexOf(query.toLowerCase()) == 0
        || employee.id.toLowerCase().indexOf(query.toLowerCase()) == 0
      ) {
        filtered.push(employee);
      }
    }
    this.filtredEmployees = filtered;
  }
  // private url = 'https://localhost:7155/api/User'
  // getUsers(event:any) {
  //   return this.http.get(this.url);
  // }


}
