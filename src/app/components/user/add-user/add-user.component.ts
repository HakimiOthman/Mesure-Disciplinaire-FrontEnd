import { Component, ViewChild } from '@angular/core';
import { Validators, FormGroup, FormControl } from '@angular/forms';
import { AddUser } from 'src/app/models/add-user';
import { UserService } from 'src/app/services/user.service';
import { generatePassword } from 'src/app/helpers/functions';
import { Router } from '@angular/router';
import { ConfirmationAlertComponent } from '../../Dashboard/alerts/confirmation-alert/confirmation-alert.component';
import { ConfirmationService, MessageService } from 'primeng/api';
import { Employee } from 'src/app/models/employee';
import { EmployeeService } from 'src/app/services/employee.service';
import { AddAccount } from 'src/app/models/add-Account';

@Component({
  selector: 'app-add-user',
  templateUrl: './add-user.component.html',
  styleUrls: ['./add-user.component.css'],
  providers: [MessageService, ConfirmationService]
})
export class AddUserComponent {
  @ViewChild(ConfirmationAlertComponent) confirmationAlert?: ConfirmationAlertComponent;
  password_test: string = '';
  filtredEmployees: Employee[] = [];
  selectedEmployee?: Employee;
  employees: Employee[] = [];
  addUserForm: FormGroup = new FormGroup({
    employee: new FormControl('', [Validators.required]),
    email: new FormControl('', [Validators.required, Validators.pattern(/^[a-zA-Z0-9._%+-]+@te\.com$/i)]),
    account_status: new FormControl('Active', [Validators.required]),
    password: new FormControl(this.password_test, [Validators.required, Validators.pattern(/^(?=.*[a-zA-Z])(?=.*\d).{8,}$/)]),
    role: new FormControl('guest', [Validators.required]),
    send: new FormControl(true, [Validators.required])
  })

  constructor(private userService: UserService, private employeeService: EmployeeService, private router: Router, private confirmationService: ConfirmationService, private messageService: MessageService) { }
  
  async ngOnInit() {
    await this.employeeService.getEmployees().subscribe((employees: Employee[]) => {
      this.employees = employees
      console.log(employees);
    });
  }
  // Add User with confirmation
  confirm(event: Event) {
    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: 'Êtes-vous sûr de vouloir créer ce compte utilisateur?',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        if (this.addUserForm.invalid) {
          this.messageService.add({ 
            severity: 'error', 
            summary: 'Rejeté', 
            detail: 'Veuillez vérifier les champs' 
          });
        } else {
          this.addUser();
        }
      }
    });
  }

  // generate password
  generatePassword(length: number) {
    this.password_test = generatePassword(length);
    this.addUserForm.controls['password'].setValue(this.password_test);
  }
  // Create user account and update employee
  async addUser() {
    const selectedEmployee = this.addUserForm.value.employee;
    
    // Prepare user account data
    const userAccount = {
      id: selectedEmployee.id,
      email: this.addUserForm.value.email,
      password: this.addUserForm.value.password,
      account_status: this.addUserForm.value.account_Status,
      role: this.addUserForm.value.role,
      // Include other relevant employee data for the user record
      // first_Name: selectedEmployee.first_Name,
      // last_Name: selectedEmployee.last_Name,
      // position: selectedEmployee.position,
      // department: selectedEmployee.department,
      // site: selectedEmployee.site
    };

    // Prepare employee update data
    const employeeUpdate = {
      ...selectedEmployee,
      withAccount: true,
      email: this.addUserForm.value.email,
      password: this.addUserForm.value.password,
      role: this.addUserForm.value.role,
      account_status: this.addUserForm.value.account_Status
    };

    const sendByEmail: boolean = this.addUserForm.value.send;

    try {
      // First, create the user account
      await this.userService.createUserAccount(userAccount, sendByEmail).subscribe(
        async (userResponse) => {
          // Then update the employee record
          await this.employeeService.updateEmployee(selectedEmployee.id, employeeUpdate).subscribe(
            (employeeResponse) => {
              this.messageService.add({ 
                severity: 'success', 
                summary: 'Opération Réussie', 
                detail: 'Le compte utilisateur a été créé avec succès' 
              });
              this.router.navigate(['/dashboard/user-management']);
            },
            (employeeError) => {
              console.error('Error updating employee:', employeeError);
              this.messageService.add({ 
                severity: 'warn', 
                summary: 'Attention', 
                detail: 'Compte créé mais erreur lors de la mise à jour des données employé' 
              });
            }
          );
        },
        (userError) => {
          console.error('Error creating user account:', userError);
          if (userError.status === 409) {
            this.messageService.add({ 
              severity: 'error', 
              summary: 'Erreur', 
              detail: userError.error.message || 'Un compte existe déjà pour cet employé' 
            });
          } else {
            this.messageService.add({ 
              severity: 'error', 
              summary: 'Erreur', 
              detail: "Une erreur s'est produite lors de la création du compte" 
            });
          }
        }
      );
    } catch (error) {
      console.error('Unexpected error:', error);
      this.messageService.add({ 
        severity: 'error', 
        summary: 'Erreur', 
        detail: "Une erreur inattendue s'est produite" 
      });
    }
  }


  // // post Request to add user
  // async addUser() {
  //   var emp ;

  //   const account: AddAccount = {
  //     email: this.addUserForm.value.email,
  //     password: this.addUserForm.value.password,
  //     account_Status: this.addUserForm.value.account_Status,
  //     role: this.addUserForm.value.role
  //   };
  //   const send: boolean = this.addUserForm.value.send;
  //   const employeeId = this.addUserForm.value.employee.id;

  //   console.log(emp);
  //   await this.userService.addAccount(account, this.addUserForm.value.employee.id, send).subscribe((response) => {
  //     this.messageService.add({ severity: 'success', summary: 'Operation Reussie', detail: 'Le Compte a été ajouter' });
  //     this.router.navigate(['/dashboard/user-management']);
  //   }, (error) => {
  //     if (error.status == 409)
  //       this.messageService.add({ severity: 'error', summary: 'Erreur', detail: error.error.message })
  //     else
  //       this.messageService.add({ severity: 'error', summary: 'Erreur', detail: "Une erreur s'est produite, veuillez réessayer" })
  //   })
  // }

  // AutoComplete Handling : 
  filterEmployee(event: any) {
    let filtered: any[] = [];
    let query = event.query;

    for (let i = 0; i < this.employees.length; i++) {
      let employee = this.employees[i];
      if (employee.last_Name.toLowerCase().indexOf(query.toLowerCase()) == 0
        || employee.first_Name.toLowerCase().indexOf(query.toLowerCase()) == 0
      ) {
        filtered.push(employee);
      }
    }
    this.filtredEmployees = filtered;
  }

  showEmployee() {
    return `${this.selectedEmployee?.id} - ${this.selectedEmployee?.last_Name} - ${this.selectedEmployee?.first_Name}`;
  }
}