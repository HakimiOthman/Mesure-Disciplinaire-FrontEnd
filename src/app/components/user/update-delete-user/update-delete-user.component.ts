import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { UserService } from 'src/app/services/user.service';
import { AddUser } from 'src/app/models/add-user';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { generatePassword } from 'src/app/helpers/functions';
import { Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';

@Component({
  selector: 'app-update-delete-user',
  templateUrl: './update-delete-user.component.html',
  styleUrls: ['./update-delete-user.component.css'],
  providers: [MessageService, ConfirmationService]
})
export class UpdateDeleteUserComponent {
  id : string  = ''; 
  user!: AddUser ; 
  action: string = ''; 
  password_test: string = ''; 

  updateUserForm: FormGroup = new FormGroup({
    email: new FormControl('', [Validators.required,  Validators.pattern(/^[a-zA-Z0-9._%+-]+@te\.com$/i)]),
    account_Status: new FormControl('Active', [Validators.required]),
    password: new FormControl(this.password_test , [ Validators.pattern(/^(?=.*[a-zA-Z])(?=.*\d).{8,}$/)]),
    role: new FormControl('guest',[Validators.required]),
    send: new FormControl(true, [Validators.required]) 
  })
  constructor(private route: ActivatedRoute , private userService: UserService, private router : Router ,private confirmationService: ConfirmationService, private messageService: MessageService) { }  
  async ngOnInit() {
    this.id = this.route.snapshot.params['id'];
    
    try {
      const response = await this.userService.getUserDetails(this.id).toPromise();
      this.user = response as AddUser;
      if (this.user) {
        this.updateUserForm.patchValue({
          email: this.user.email,
          account_Status: this.user.account_status,
          role : this.user.role
        })
      }
    } catch (error) {
      console.log(error);
    }
  }
  

  // generate password
  generatePassword(length: number) {
    this.updateUserForm.get('password')?.setValue(generatePassword(length)) ;
  }

  update_user(){
    
    const data = {
      email: this.updateUserForm.value.email,
      password: this.updateUserForm.value.password,
      account_Status: this.updateUserForm.value.account_Status,
      role: this.updateUserForm.value.role,
      send: this.updateUserForm.value.send
    }
    console.log('=> data : ', data)
    this.userService.updateUserAccount(this.user.id,  data).subscribe(
        response => {
          console.log('response : ',response)
        }, error =>{
          console.log(error)
        }
      )
    // this.user.email = this.updateUserForm.value.email
    // this.user.password = this.updateUserForm.value.password
    // this.user.account_Status = this.updateUserForm.value.account_Status
    // this.user.role = this.updateUserForm.value.role
    //debugger;
    // this.userService.updateUser(this.user.id ,undefined, this.user).subscribe(
    //   response => {
    //     console.log('response : ',response)
    //   }, error =>{
    //     console.log(error)
    //   }
    // )
    // console.log(this.updateUserForm.value)
  }

  confirm(event: Event, isUpdate:boolean) {
    this.confirmationService.confirm({
        target: event.target as EventTarget,
        message: 'Are you sure that you want to proceed?',
        icon: 'ti ti-exclamation-circle',
        accept: () => {
          if( isUpdate) {
            if(this.updateUserForm.invalid){
              this.messageService.add({ severity: 'error', summary: 'Rejet', detail: 'Veuillez verifier les champs' });            }
            else{
              this.update_user()
              this.messageService.add({ severity: 'success', summary: 'Operation reussie', detail: 'Votre utilisateur a été modifier avec succés' });            
              this.router.navigate(['/dashboard/user-management'])
            }
          }else{
            this.userService.removeUser(this.user.id).subscribe(
              response => {
                this.messageService.add({ severity: 'success', summary: 'Supprimé', detail: "L'utilisateur a été supprimé ! " });
                this.router.navigate(['/dashboard/user-management'])
              },error => {
                console.log(' error ' ,error)
              }

            )
          }
          
        }
    });
}

  submit(){
    
  }
}
