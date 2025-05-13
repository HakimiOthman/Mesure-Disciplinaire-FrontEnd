import { Component } from '@angular/core';
import { DynamicDialogConfig } from 'primeng/dynamicdialog';
import { Employee } from 'src/app/models/employee';
import { UserService } from 'src/app/services/user.service';

@Component({
  selector: 'app-details-employee',
  templateUrl: './details-employee.component.html',
  styleUrls: ['./details-employee.component.css'],
})
export class DetailsEmployeeComponent {
    employee?: Employee;
    constructor(public config: DynamicDialogConfig, private userService : UserService) { }
  
    async ngOnInit(){
      this.userService.getUserDetails(this.config.data.id).subscribe((user: any) => {
        this.employee =  user as Employee ; 
        console.log("result : ", this.employee )
      });
    }
}
