import { Component, Input } from '@angular/core';
import { DynamicDialogConfig } from 'primeng/dynamicdialog';
import { AddUser } from 'src/app/models/add-user';
import { NotificationService } from 'src/app/services/notification/notification.service';
import { UserService } from 'src/app/services/user.service';

@Component({
  selector: 'app-details-user',
  templateUrl: './details-user.component.html',
  styleUrls: ['./details-user.component.css']
})
export class DetailsUserComponent {
  user?: AddUser ; // @Input() 
  @Input() isActive?: boolean ;
  @Input() profile : string = "superadmin";
  profiles: { [key:string] : any} = {
    "superadmin" :{ value: "Super Administrateur", color: "danger"},
    "admin" :{ value: "Administrateur", color: "warning"},
    "chief" :{ value: "Chef", color: "success"},
    "guest" :{ value: "Invité", color: "info"},
  };
  
  constructor(private userService: UserService, private notificationService: NotificationService ,public config: DynamicDialogConfig ) { }
  async ngOnInit(){
    // console.log("=======> id : ", this.config.data.id)
    await this.userService.getUserDetails(this.config.data.id).subscribe((user: any) => {
      this.user =  user as AddUser ; 
      console.log("result : ", this.user )
    });
    console.log("profile ",this.profiles[this.profile].value)
  }
  test(){
    console.log("confirmed")
  }
  verifyAccount(){
    if(this.user){
      this.userService.verifyAccount(this.user.id).subscribe( (response) => {
        console.log(response);
      }, (error) => {
        console.log(error);
      });
    }
    window.location.reload()
  }
  
}