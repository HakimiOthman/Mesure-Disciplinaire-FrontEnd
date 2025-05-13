import { Component } from '@angular/core';
import { Subscription } from 'rxjs';
import { EmployeeService } from 'src/app/services/employee.service';
import { GlobalDataService } from 'src/app/services/global-data.service';

@Component({
  selector: 'app-meeting-report',
  templateUrl: './meeting-report.component.html',
  styleUrls: ['./meeting-report.component.css']
})
export class MeetingReportComponent {

  private subscription!: Subscription;
  initialData? : any; 
  loading: boolean = true;
  reportData = {
    employee: '',
    representantTE: '' , 
    datetimeMeeting: new Date() , 
    titleAr: '' ,
    statment: ''
  }
  notOkey: boolean = false

  constructor(private employeeService: EmployeeService, private globalDataService: GlobalDataService) {
    
  }

  ngOnInit(){
    this.subscription = this.globalDataService.currentData.subscribe(data => {
      this.getInitialInfo(data.sanctionId);
    });

    this.globalDataService.invokedMeetingFunction$.subscribe((invocation) => {
      if (invocation) {
        let result;
        if (invocation.functionName == 'validateReport') 
        {
          result = this.validateReport();
          this.globalDataService.sendResponse(result);
        }
      }
    });

  }

  getInitialInfo ( sanctionId : number ){
    let datetimeMeeting = new Date(); 
    this.subscription = this.globalDataService.currentUserData.subscribe(data => {
      datetimeMeeting = data.datetimeMeeting;
    });
    this.employeeService.getArabicInfo(sanctionId).subscribe((data)=>{
      this.initialData = data
      const firstName = data.userAr?.first_Name ? data.userAr?.first_Name : '';
      const lastName = data.userAr?.last_Name ? data.userAr?.last_Name : '';
      const titleAr = data.titleAr ? data.titleAr : '';
      this.reportData = {
        employee: firstName + ' ' + lastName,
        representantTE : '', 
        datetimeMeeting: new Date(datetimeMeeting) , 
        titleAr: titleAr,
        statment: ''
      }
      this.loading = false;
    }, (error)=> {
      console.error(error)
    })
  } 

  validateReport(){
    console.log("🌞🌞🌞🌞 invoked baby ")
    if(  this.reportData.employee == '' || 
      this.reportData.representantTE == ''  || this.reportData.statment == ''  ||
      this.reportData.titleAr == ''  ){
        this.notOkey = true ; 
        return true; 
      }
    
    else{
      this.notOkey = false ; 
      this.globalDataService.updateUserData(this.reportData);
      return false;
    }
  }
}
