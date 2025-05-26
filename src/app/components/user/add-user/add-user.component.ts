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
    account_Status: new FormControl('Active', [Validators.required]),
    password: new FormControl(this.password_test, [Validators.required, Validators.pattern(/^(?=.*[a-zA-Z])(?=.*\d).{8,}$/)]),
    role: new FormControl('guest', [Validators.required]),
    send: new FormControl(true, [Validators.required])
  })

  constructor(private userService: UserService, private employeeService: EmployeeService, private router: Router, private confirmationService: ConfirmationService, private messageService: MessageService) { }
  
  async ngOnInit() {
    await this.employeeService.getEmployees().subscribe((employees: Employee[]) => {
      this.employees = employees
    });
  }
  // Add User with confirmation
  confirm(event: Event) {
    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: 'Are you sure that you want to proceed?',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        if (this.addUserForm.invalid)
          this.messageService.add({ severity: 'error', summary: 'Rejeté', detail: 'Veuillez vérifier les champs' });
        else
          this.addUser();
      }
    });
  }


  // generate password
  generatePassword(length: number) {
    this.password_test = generatePassword(length);
    this.addUserForm.controls['password'].setValue(this.password_test);
  }

  // post Request to add user
  async addUser() {
    var emp ;

    const account: AddAccount = {
      email: this.addUserForm.value.email,
      password: this.addUserForm.value.password,
      account_Status: this.addUserForm.value.account_Status,
      role: this.addUserForm.value.role
    };
    const send: boolean = this.addUserForm.value.send;
    const employeeId = this.addUserForm.value.employee.id;

    this.employeeService.getEmployeeById(employeeId).subscribe((employee: Employee) => {
          this.userService.addUser(employee,undefined,true);
    });
    console.log(emp);
    await this.userService.addAccount(account, this.addUserForm.value.employee.id, send).subscribe((response) => {
      this.messageService.add({ severity: 'success', summary: 'Operation Reussie', detail: 'Le Compte a été ajouter' });
      this.router.navigate(['/dashboard/user-management']);
    }, (error) => {
      if (error.status == 409)
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: error.error.message })
      else
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: "Une erreur s'est produite, veuillez réessayer" })
    })
  }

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