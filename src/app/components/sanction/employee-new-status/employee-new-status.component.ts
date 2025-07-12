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
  
    constructor(
      private route: ActivatedRoute, 
      private sanctionService: SanctionService, 
      private employeeService: EmployeeService, 
      private globalDataService: GlobalDataService, 
      private messageService: MessageService
    ) {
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
      console.log("EmployeeNewStatusComponent: ngOnInit called");
      
      this.globalDataService.currentData.subscribe((data: any) => {
        console.log("EmployeeNewStatusComponent: Received data from GlobalDataService:", data);
        
        // Fix: Check for employeeId instead of userId
        if (data.employeeId) {
          console.log("EmployeeNewStatusComponent: Getting employee data for:", data.employeeId);
          this.getEmployee(data.employeeId).subscribe((employee: any) => {
            console.log("EmployeeNewStatusComponent: Employee data received:", employee);
            this.employee = employee;
          });
          
          // Also get sanctions for this employee
          this.getSanction(data.employeeId).subscribe((sanctions: any) => {
            console.log("EmployeeNewStatusComponent: Sanctions received:", sanctions);
            this.sanctions = sanctions;
          });
        } else {
          console.log("EmployeeNewStatusComponent: No employeeId found in data");
        }
        
        // Handle existing decision
        if(data.decision) {
          console.log("EmployeeNewStatusComponent: Setting decision:", data.decision);
          let decision = this.steps.find(s => s.label == data.decision);
          this.decision = decision;
        }
      });
    }

    getEmployee(employeeId: string): Observable<any> {
      return this.employeeService.getEmployeeWithStatistics(employeeId);
    }
    
    getSanction(employeeId: string): Observable<any> {
      return this.sanctionService.getCurrentSanctions(employeeId);
    }
    
    selectEntry(entry: any) {
      console.log("EmployeeNewStatusComponent: Entry selected:", entry);
      
      if(! this.isStatusExistes(entry.label)){
        this.getFault(entry.label);
        this.selectedEntry = entry;
        console.log("EmployeeNewStatusComponent: Selected entry set to:", this.selectedEntry);
      }
      
      if( entry.label == 'ep') {
        console.log("EmployeeNewStatusComponent: Opening EP schedule dialog");
        this.schedualVisible = true;
      }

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
      return yearsDifference;
    }

    ValidScheduale(){
      if( this.date && this.time ){
        let combinedDate = new Date(this.date);
        combinedDate.setHours(this.time.getHours());
        combinedDate.setMinutes(this.time.getMinutes());
        combinedDate.setSeconds(this.time.getSeconds());
        combinedDate.setMilliseconds(this.time.getMilliseconds());
        console.log("EmployeeNewStatusComponent: Combined date created:", combinedDate);
        this.globalDataService.updatePvDate(combinedDate);
        this.schedualVisible = false; 
      }
      else {
        this.messageService.add({ 
          severity: 'error', 
          summary: 'Champs non remplis', 
          detail: "Vous devez remplir la date et l'heure" 
        });
      }
    }
}