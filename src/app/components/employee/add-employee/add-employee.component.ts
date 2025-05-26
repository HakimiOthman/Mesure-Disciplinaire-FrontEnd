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
    supervisor: new FormControl<object | null>(null),
    // contract_type: new FormControl('', [Validators.required]),
    withAccount: new FormControl(false),
    accountInfo: new FormGroup({
      email: new FormControl('', [Validators.required, Validators.pattern(/.+@te\.com$/)]),
      account_Status: new FormControl('Active', [Validators.required]),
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
  submit() {

    if (this.otherControl.invalid) {
      this.messageService.add({ severity: 'error', summary: 'Rejeté', detail: 'Veuillez vérifier les champs' });
    }
    else {
      console.log("=====> Form : ", this.addEmployeeForm.value);
      this.addEmployeeForm.value.supervisor = this.addEmployeeForm.value.supervisor?.id;
      var employee: any = {};
      var send: boolean = false;
      const { accountInfo, ...rest } = this.addEmployeeForm.value;
      if (this.addEmployeeForm.get('withAccount')!.value === false) {
        employee = {
          ...rest,
          account_Status: '',

        };
      } else {
        if (!this.accountInfo.invalid) {
          const { email, password, account_Status, role } = this.addEmployeeForm.value.accountInfo;
          send = this.addEmployeeForm.value.accountInfo.send;
          employee = {
            ...rest,
            email,
            password,
            account_Status,
            role
          };
          send = this.addEmployeeForm.value.accountInfo.send;
        } else {
          this.messageService.add({ severity: 'error', summary: 'Rejeté', detail: 'Veuillez vérifier les champs' });
          return;
        }
      }
      // console.log(employee);
      this.employeeService.addEmployee(employee).subscribe((response) => {
        setTimeout(() => {
          this.messageService.add({ severity: 'success', summary: 'Operation réussie', detail: "L'employée est ajouté avec succés, Verifier la liste des employés" });
        }, 2000);
        console.log("response", response);
        this.router.navigate(['/dashboard/employee-management']);
      }, (error) => {
        console.log(error)
        console.log('employee ', employee);
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: 'cet utilisateur existe déjà !' });

      });
    }


  }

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
