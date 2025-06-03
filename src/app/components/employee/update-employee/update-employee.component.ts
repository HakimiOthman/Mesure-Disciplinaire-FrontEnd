import { Component, ViewChild } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { FilePondOptions, FilePondInitialFile } from 'filepond';
import { FilePondComponent } from 'ngx-filepond';
import { ConfirmationService, MessageService } from 'primeng/api';
import { generatePassword } from 'src/app/helpers/functions';
import { AddUser } from 'src/app/models/add-user';
import { Employee } from 'src/app/models/employee';
import { UserService } from 'src/app/services/user.service';
import { EmployeeService } from 'src/app/services/employee.service';
import { quotes } from 'html2canvas/dist/types/css/property-descriptors/quotes';

@Component({
  selector: 'app-update-employee',
  templateUrl: './update-employee.component.html',
  styleUrls: ['./update-employee.component.css'],
  providers: [MessageService, ConfirmationService]
})
export class UpdateEmployeeComponent {
  id: string = '';
  employee!: Employee;
  employees: Employee[] = []; // list of user who could be supervisro
  filtredEmployees: Employee[] = []; // auto complite list after filtration
  password_test: string = '';
  photo?: File;
  // pondFiles: FilePondOptions["files"] = [
  //   {
  //     source: "assets/images/profile/user-1.jpg",

  //     options: {
  //       type: "local",
  //     }
  //   }
  // ];
  @ViewChild("myPond") myPond?: FilePondComponent;

  pondOptions = {
    class: 'my-filepond',
    server: {
      process: null,
      load: (
        source: string,
        load: (file: Blob) => void,
        error: (errorText?: string) => void,
        progress: (computable: boolean, loadedSize: number, totalSize: number) => void,
        abort: () => void,
        headers: (headers: Headers) => void
      ) => {
        fetch(source)
          .then(response => response.blob())
          .then(blob => {
            load(blob);
          })
          .catch(err => {
            error(err.message);
          });
      }
    },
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
    styleButtonRemoveItemPosition: "center bottom",
    //files: [] as FilePondOptions["files"] 
  };

  files: FilePondInitialFile[] = [];

  // pondFiles: FilePondOptions["files"] = [

  // ];
  updateEmployeeForm: FormGroup = new FormGroup({
    cin: new FormControl('', [Validators.required, Validators.pattern(/^[A-Za-z]{1,2}\d{6,}$/)]),
    gender: new FormControl('Femme', [Validators.required]),
    last_Name: new FormControl('', [Validators.required, Validators.pattern(/^[a-zA-Z\s]*$/)]),
    first_Name: new FormControl('', [Validators.required, Validators.pattern(/^[a-zA-Z\s]*$/)]),
    address: new FormControl('', [Validators.required]),
    tel: new FormControl('', [Validators.required]),
    birth_date: new FormControl("2000-05-15", [Validators.required]),
    status: new FormControl("Célibataire", [Validators.required]),
    id: new FormControl('', [Validators.required, Validators.pattern(/^te.*/i)]),
    position: new FormControl('Directeur général', [Validators.required]),
    site: new FormControl('TACI', [Validators.required]),
    department: new FormControl('Production', [Validators.required]),
    business_Unit: new FormControl('Business Unite I', [Validators.required]),
    segment: new FormControl('SI', [Validators.required]),
    local_Job_Title: new FormControl('TPLI', [Validators.required]),
    hiring_Date: new FormControl("2024-05-15", [Validators.required]),
    supervisor: new FormControl<object | null | string>(null),
    withAccount: new FormControl(false),
    Deleted: new FormControl(false),
    accountInfo: new FormGroup({
      email: new FormControl('', [Validators.required, Validators.email]),
      account_Status: new FormControl('Active', [Validators.required]),
      password: new FormControl(this.password_test, [Validators.pattern(/^(?=.*[a-zA-Z])(?=.*\d).{8,}$/)]),
      role: new FormControl('guest', [Validators.required]),
      send: new FormControl(true, [Validators.required])
    })

  });

  constructor(private route: ActivatedRoute, private confirmationService: ConfirmationService, private messageService: MessageService, private userService: UserService, private router: Router, private employeeService: EmployeeService) {
    this.updateEmployeeForm.get('withAccount')!.valueChanges.subscribe(value => {
      const accountInfoGroup = this.updateEmployeeForm.get('accountInfo') as FormGroup;
      if (value) {
        accountInfoGroup.enable();
      } else {
        accountInfoGroup.disable();
      }
    });
    this.updateEmployeeForm.get('accountInfo')!.disable();
  }

  async ngOnInit() {
    await this.employeeService.getEmployees().subscribe((employees: Employee[]) => {
      this.employees = employees
    });
    this.id = this.route.snapshot.params['id'];
    var imageUrl = 'assets/images/profile/user-1.jpg';
    try {
      const response = await this.employeeService.getEmployeeById(this.id).toPromise()
        .then((response: any) => {
          console.log(response);
          this.employee = response
          console.log(this.employee)
          if (response.photo != null) {
            imageUrl = 'https://localhost:7155/' + response.photo;
          }
          this.files = [{
            source: imageUrl,
            options: {
              type: 'local'
            }
          }];
        });


      this.updateEmployeeForm.patchValue({
        ...this.employee,
        hiring_Date: this.employee.hiring_Date?.toString().slice(0, 10),
        birth_date: this.employee.birth_Date?.toString().slice(0, 10),
        // cin: this.employee.cin,
        // gender: this.employee.gender,
        // last_Name: this.employee.last_Name,
        // first_Name: this.employee.first_Name,
        // address: this.employee.address,
        // tel: this.employee.tel,
        // status: this.employee.status,
        // id: this.employee.id,
        // position: this.employee.position,
        // site: this.employee.site,
        // department: this.employee.department,
        // business_Unit: this.employee.business_Unit,
        // segment: this.employee.segment,
        // local_Job_Title: this.employee.local_Job_Title,
        // hiring_Date: this.employee.hiring_Date ? this.employee.hiring_Date.toString().slice(0, 10) : '',
        // birth_date: this.employee.birth_Date ? this.employee.birth_Date.toString().slice(0, 10) : '',
        // supervisor: this.employee.supervisor,
        // supervisorId: this.employee.supervisor.id,
        // withAccount: this.employee.withAccount,
      });
      console.log(this.updateEmployeeForm);

      // console.log();
      if (this.employee.withAccount) {
        console.log("ssssss")
        this.updateEmployeeForm.get('accountInfo')!.enable();

        // 🔁 Fetch user account info
        const user: any = await this.employeeService.getEmployeeAccountById(this.id).toPromise();
        console.log(user);
        this.updateEmployeeForm.get('accountInfo')!.patchValue({
          email: user.email,
          account_Status: user.account_Status,
          role: user.role,
          send: true
        });
        console.log(this.updateEmployeeForm);
      }

      // if( this.employee.account_status !="Supprimé")
      // {
      //   this.updateEmployeeForm.patchValue({
      //     withAccount: true
      //   })
      //   this.accountInfo.patchValue({
      //     email: this.employee.email,
      //     account_Status: this.employee.account_status,
      //     role : this.employee.role
      //   })

      // }else{


      // }
    } catch (error) {
      console.log(error)
    }

  }
  get accountInfo() {
    return this.updateEmployeeForm.get('accountInfo') as FormGroup;
  }
  confirm(event: Event) {
    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: 'Are you sure that you want to proceed?',
      icon: 'ti ti-check',
      accept: () => {
        this.submit()
      }
    });
  }

  get otherControl(): FormGroup {
    const controls = { ...this.updateEmployeeForm.controls };
    delete controls['accountInfo'];
    return new FormGroup(controls);
  }

  submit() {
    console.log(this.otherControl)
    if (this.otherControl.invalid) {
      this.messageService.add({ severity: 'error', summary: 'Rejeté', detail: 'Veuillez vérifier les champs' });
    }
    else {
      var employee: any = {};
      var send: boolean = false;
      const { accountInfo, ...rest } = this.updateEmployeeForm.value;
      const withAccount = this.updateEmployeeForm.get('withAccount')!.value;

      if (this.updateEmployeeForm.get('withAccount')!.value === false) {
        employee = {
          ...rest,
          withAccount: false,
          // supervisorId: this.employee.supervisorId
        };
        console.log('account info ', accountInfo)
        console.log('rest  : ', rest)
        console.log('Employee : ' + employee)

      } else {
        if (!this.accountInfo.invalid) {
          const { email, password, account_Status, role } = this.updateEmployeeForm.value.accountInfo;
          send = this.updateEmployeeForm.value.accountInfo.send;
          employee = {
            ...rest,
            // supervisorId: this.employee.supervisorId,
            email,
            password,
            account_Status,
            role
          };

        } else {
          this.messageService.add({ severity: 'error', summary: 'Rejeté', detail: 'Veuillez vérifier les champs' });
          return;
        }
      }
      console.log('Employee : ', employee)
      console.log("ana hnaaaaa")
      console.log('photo : ', this.photo)
      if (!withAccount) {
        // CASE 1: Only employee
        this.employeeService.updateEmployee(this.employee.id, employee).subscribe(
          (response) => {
            console.log(response);
            this.router.navigate(['/dashboard/employee-management'])
          },
          (error) => {
            console.log(error)
            this.messageService.add({ severity: 'error', summary: 'Rejeté', detail: "Une erreur est survenue lors de l'exécution de l'opération. " });
          }
        );
      } else if (withAccount) {
        // CASE 2: Employee + Account
        const employee: Employee = {
          ...rest,
          email: withAccount ? accountInfo.email : '',
          supervisorId: rest.supervisor?.id ?? null,
          Updated_At: new Date()
        };

        const user: AddUser = {
          cin: rest.cin,
          id: "",
          creation_date: null,
          Deleted: false,
          last_Name: rest.last_Name,
          first_Name: rest.first_Name,
          photo: null,
          EmployeeId: rest.Id,
          supervisorId: rest.supervisor?.id ?? employee.id,
          email: withAccount ? accountInfo.email : '',
          password: withAccount ? accountInfo.password : '',
          account_Status: withAccount ? accountInfo.account_Status : '',
          role: withAccount ? accountInfo.role : '',
        };

        const payload = {
          userData: user,
          employeeData: employee
        };

        this.employeeService.updateFullEmployeeWithAccount(payload).subscribe({
          next: () => {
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
            console.error(error);
            this.messageService.add({
              severity: 'error',
              summary: 'Erreur',
              detail: error?.error?.error ?? 'Échec de l’ajout de l’employé et du compte'
            });
          }
        });

        // this.userService.addUser(employee, this.photo ,send).subscribe((response) => {
        //   setTimeout(() => {  
        //     this.messageService.add({ severity: 'success', summary: 'Operation réussie', detail: "L'employée est ajouté avec succés, Verifier la liste des employés" });
        //   }, 2000);
        //   console.log("response",response);
        //   this.router.navigate(['/dashboard/employee-management']);
        // },(error) => {
        //   console.log(error)
        //   console.log('employee ',employee);
        //   this.messageService.add({ severity: 'error', summary: 'Erreur', detail: 'cet utilisateur existe déjà !' });

        // });
      }
    }
  }
  pondHandleInit() {
    console.log('FilePond has initialised', this.myPond);
  }

  pondHandleAddFile(event: any) {
    this.photo = event.file.file;
  }

  // generate password
  generatePassword(length: number) {
    this.password_test = generatePassword(length);
    this.accountInfo.controls['password'].setValue(this.password_test);
  }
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
}
