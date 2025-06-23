import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MessageService } from 'primeng/api';
import { Observable } from 'rxjs';
import { EmployeeService } from 'src/app/services/employee.service';
import { GlobalDataService } from 'src/app/services/global-data.service';
import { SanctionService } from 'src/app/services/sanction.service';
@Component({
  selector: 'app-employee-new-status',
  templateUrl: './employee-new-status.component.html',
  styleUrls: ['./employee-new-status.component.css'],
  providers: [MessageService]
})
export class EmployeeNewStatusComponent {
  sanctions?: any[];
  employee? : any;
  steps: any[];
  selectedEntry: any;
  baseUrl = 'https://localhost:7155/';
  schedualVisible: boolean = false; 
  date?: Date | undefined;
  time: Date | undefined;
  decision? : string;
  
    constructor(private route: ActivatedRoute, private sanctionService: SanctionService, private employeeService: EmployeeService, private globalDataService: GlobalDataService, private messageService: MessageService) {
        this.steps = [
            { label: 'avertissement',status: 'Avertissment', icon: 'ti ti-flag' },
            { label: 'blame1',status: '1er blame', icon: 'ti ti-number-1' },
            { label: 'blame2',status: '2ème blame', icon: 'ti ti-number-2' },
            { label: 'blame3',status: '3ème blame', icon: 'ti ti-number-3' },
            { label: 'ep',status: 'Entretien Préalable', icon: 'ti ti-calendar-plus' },
            // { label: 'pv',status: 'Procés Verbale', icon: 'ti ti-writing' },
            // { label: 'licenciement',status: 'Licenciement', icon: 'ti ti-door-exit' },
        ];
    }

    ngOnInit() {

      this.globalDataService.currentData.subscribe((data: any) => {
        if (data.userId) {
          this.getEmployee(data.userId).subscribe((employee: any) => {
            this.employee = employee;
          });
          // this.getSanction(data.userId).subscribe((sanctions: any) => {
          //   this.sanctions = sanctions;
          //   console.log("sanctions : ", sanctions)
          // });
        }
        // if(data.decision)
        //  {
        //   let decision = this.steps.find(s => s.label == data.decision)
        //   this.decision = decision
        // }
      });
    }

    getEmployee(userId: string): Observable<any> {
      return this.employeeService.getEmployeeWithStatistics(userId);
    }
    getSanction(userId: string): Observable<any> {
      return this.sanctionService.getCurrentSanctions(userId);
    }
    
    selectEntry(entry: any) {
      // console.log("is : " +  entry.status.toLowerCase() + " existes ? " + this.isStatusExistes(entry.label));
      if(! this.isStatusExistes(entry.label)){
        this.getFault(entry.label);
        this.selectedEntry = entry;
      }
      if( entry.label == 'ep')
        this.schedualVisible = true

      this.globalDataService.updateDecision(entry.label);

    }

    isStatusExistes(status: string){
      if(this.sanctions) 
        return this.sanctions?.filter(s => s.employeeNewStatus == status).length > 0;
      return false;
    }

    getFault(sanction: string){
      const san = this.sanctions?.find(s => s.employeeNewStatus == sanction);
      if( san )
        return san.sanction.fault.title

      return null; 
    }

    getDate( sanction : string) {
      const san = this.sanctions?.find(s => s.employeeNewStatus == sanction);
      if (san) {
        const date = new Date(san.decision_Date);
        return date.toISOString().split('T')[0];
      }
      return null;
    }

    getYearsOfService(hiring_Date : Date){
      const hr = new Date(hiring_Date);
      const currentDate = new Date();
      let yearsDifference = currentDate.getFullYear() - hr.getFullYear();
      if (
        currentDate.getMonth() < hr.getMonth() ||
        (currentDate.getMonth() === hr.getMonth() && currentDate.getDate() < hr.getDate())
    ) {
        yearsDifference--;
    }
    //console.log("yearsDifference", yearsDifference);
      return yearsDifference;
    }

    ValidScheduale(){
      if( this.date && this.time ){
        let combinedDate = new Date(this.date);
        combinedDate.setHours(this.time.getHours());
        combinedDate.setMinutes(this.time.getMinutes());
        combinedDate.setSeconds(this.time.getSeconds());
        combinedDate.setMilliseconds(this.time.getMilliseconds());
        console.log("combinedDate", combinedDate);
        this.globalDataService.updatePvDate(combinedDate);
        this.schedualVisible = false; 
      }
      else
      {
        this.messageService.add({ severity: 'error', summary: 'Champs non remplis', detail: "Vous devez remplir la date et l'heure" });

      }
    }

    
}
