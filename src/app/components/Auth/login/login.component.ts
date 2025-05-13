import { Component } from '@angular/core';
import { User } from 'src/app/models/user';
import { FormGroup, Validators, FormControl } from '@angular/forms';
import { AuthService } from 'src/app/services/auth.service';

import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
  providers: [MessageService]
})
export class LoginComponent { 
  
  loginForm: FormGroup = new FormGroup({
    emailorId: new FormControl('',[Validators.required]),
    password: new FormControl('',[Validators.required])
  });
  submitted = false;
  error? : string ;
  constructor(private Auth: AuthService, private router : Router, private messageService: MessageService ) { }
  

  login(){
    const emailRegex =  /@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const user: User = (emailRegex.test(this.loginForm.value.emailorId) ? {id: "",email: this.loginForm.value.emailorId, password: this.loginForm.value.password} : {id: this.loginForm.value.emailorId,email : "" ,password: this.loginForm.value.password}); 
    this.Auth.getUserDetails(user).subscribe((data: any) => {
      //console.log(data.token);
      localStorage.setItem('token', data.token);
      
      this.router.navigate(['/dashboard']);
    } 
    , (error: any) => {
      if(error.status =='400')
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: error.error });
 
      else
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: "Une erreur s'est produite, veuillez réessayer" });
        // this.error = "Une erreur s'est produite, veuillez réessayer";
        
    });
  }
  togglePassword(){
    const togglePasswordIcons = document.querySelectorAll('.toggle-password');
    togglePasswordIcons[0].classList.toggle('ti-eye');
    togglePasswordIcons[0].classList.toggle('ti-eye-off');

    
    const input = document.getElementById('password-field');
    //console.log(input);
    if (input && input instanceof HTMLInputElement) {
      input.type = input.type === 'password' ? 'text' : 'password';
    }
  }

  show(){
    this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Message Content' });
  }
}
