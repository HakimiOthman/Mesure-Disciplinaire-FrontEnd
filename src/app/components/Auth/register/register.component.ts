import { Component, Input } from '@angular/core';
import {Validators, FormGroup, FormControl} from '@angular/forms';
import { UserRegister } from 'src/app/models/user-register';
import { matchValidator } from 'src/app/helpers/emailIdValidator';
import { AuthService } from 'src/app/services/auth.service';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { trigger } from '@angular/animations';
@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css'],
  providers: [MessageService]
})
export class RegisterComponent {
  submitted : boolean = false;
  requestResponse: string = '';
  requestResponseSuccess: string = '';
  registerForm: FormGroup = new FormGroup({
    id: new FormControl('', [Validators.required, Validators.pattern(/^te.*/i)]),
    cin: new FormControl('', [Validators.required, Validators.pattern(/^[A-Za-z]{1,2}\d{6,}$/)]),
    email: new FormControl('', [Validators.required, Validators.pattern(/^[a-zA-Z0-9._%+-]+@te\.com$/)]),
    password: new FormControl('', [Validators.required, Validators.pattern(/^(?=.*[a-zA-Z])(?=.*\d).{8,}$/)]),
    passwordConf: new FormControl('', [Validators.required, Validators.pattern(/^(?=.*[a-zA-Z])(?=.*\d).{8,}$/)]),
    firstName: new FormControl('', [Validators.required, Validators.pattern(/^[a-zA-Z\s]*$/)]),
    lastName: new FormControl('', [Validators.required, Validators.pattern(/^[a-zA-Z\s]*$/)]),
}
,{
  validators: matchValidator('password', 'passwordConf')
});

constructor(private Auth: AuthService, private router: Router, private messageService: MessageService) { }
register(){
  this.submitted = true; 
  const userRegister : UserRegister = {
    id: this.registerForm.value.id,
    cin: this.registerForm.value.cin,
    email: this.registerForm.value.email,
    password: this.registerForm.value.password,
    first_Name: this.registerForm.value.firstName,
    last_Name: this.registerForm.value.lastName
  }
   console.log(userRegister);
   this.Auth.registerUser(userRegister).subscribe((data: any) => {
    this.messageService.add({ severity: 'success', summary: 'succès', detail: 'Votre compte a été créer' });
    this.submitted = false; 
    setTimeout(() => {
      this.router.navigate(['/dashboard']);
    }, 3000);
    }
   , (error: any) => {
      console.log(" with errors")
      this.messageService.add({ severity: 'error', summary: 'Erreur', detail:  error.error});
      this.submitted = false; 
      console.log(error);
    });
  }

}
