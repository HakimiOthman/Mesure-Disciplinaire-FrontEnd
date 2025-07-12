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
  steps: any[];
  sanctions?: any[];
  employee?: any;
  selectedEntry: any;
  baseUrl = 'https://localhost:7155/';
  schedualVisible: boolean = false;
  dates?: Date[] = []; // map period
  period: number | null = null;
  date?: Date; // licenciement date
  title = 'Mise à pieds';
  label = 'map';
  dateValidationError: boolean = false;
  constructor(private route: ActivatedRoute, private sanctionService: SanctionService, private employeeService: EmployeeService, private globalDataService: GlobalDataService, private messageService: MessageService) {
    this.steps = [
      { label: 'map', status: 'Mise à pieds', icon: 'ti ti-writing' },
      { label: 'licenciement', status: 'Licenciement', icon: 'ti ti-door-exit' },
    ];
  }
  ngOnInit() {
    this.globalDataService.currentData.subscribe((data: any) => {
      if (data.userId) {
        this.getEmployee(data.userId).subscribe((employee: any) => {
          this.employee = employee;
        });
        this.getSanction(data.userId).subscribe((sanctions: any) => {
          this.sanctions = sanctions;
        });
      }
    });
  }

  getEmployee(userId: string): Observable<any> {
    return this.employeeService.getEmployeeWithStatistics(userId);
  }
  getSanction(userId: string): Observable<any> {
    return this.sanctionService.getCurrentSanctions(userId);
  }

  selectEntry(entry: any) {
    console.log("is : " + entry.status.toLowerCase() + " existes ? " + this.isStatusExistes(entry.label));

    if (!this.isStatusExistes(entry.label)) {
      this.getFault(entry.label);
      this.selectedEntry = entry;
    }
    if (entry.label == 'map') {
      this.title = 'jours de mise à pieds';
      this.label = 'map';
      this.schedualVisible = true;
    } else {
      this.title = 'Date de licenciement';
      this.label = 'licenciement';
      this.schedualVisible = true;
    }

    this.globalDataService.updateDecision(entry.label);

  }

  isStatusExistes(status: string) {
    if (this.sanctions)
      return this.sanctions?.filter(s => s.employeeNewStatus == status).length > 0;
    return false;
  }

  getFault(sanction: string) {
    const san = this.sanctions?.find(s => s.employeeNewStatus == sanction);
    if (san)
      return san.sanction.fault.title

    return null;
  }

  getDate(sanction: string) {
    const san = this.sanctions?.find(s => s.employeeNewStatus == sanction);
    if (san) {
      const date = new Date(san.decision_Date);
      return date.toISOString().split('T')[0];
    }
    return null;
  }

  getYearsOfService(hiring_Date: Date) {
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

  ValidMap() {
    if (this.label == 'map') {

      if (this.dates?.length === 2 && this.period !== null) {
        this.globalDataService.setMapPeriod({
          period: this.period,
          startDate: this.dates[0],
          endDate: this.dates[1]
        });
        this.schedualVisible = false;

        console.log('Map Period Saved:', this.globalDataService.mapPeriod);
      } else {
        console.error('Please select two dates before saving.');
      }
    } else {
      if (this.date) {
        this.globalDataService.updatePvDate(this.date);
        console.log('Licenciement Date Saved:', this.date);
        this.schedualVisible = false;

      } else {
        console.error('Please select a date before saving.');
      }
    }
  }

  // Map period manipulation 
  onDateSelect(event: any) {
    // Limit selection to two dates
    if (this.dates)
      if (this.dates.length > 2) {
        this.dates = this.dates?.slice(0, 2);
      }

    // Validate the date difference
    if (this.dates?.length === 2) {
      const diffDays = Math.abs(this.calculateDateDiff(this.dates[0], this.dates[1]));

      if (diffDays > 8) {
        this.dateValidationError = true;
        this.dates.pop(); // Remove the last date if invalid
        this.messageService.add({
          severity: 'warn',
          summary: 'Invalid Date Selection',
          detail: 'The difference between the two selected dates should be 8 days or less.'
        });
      } else {
        this.dateValidationError = false;
        this.period = diffDays;
        console.log('period : ' + this.period);
      }
    } else {
      this.dateValidationError = false;
    }
  }

  clearSelection() {
    this.dates = [];
    this.dateValidationError = false;
  }

  calculateDateDiff(date1: Date, date2: Date): number {
    const timeDiff = Math.abs(date2.getTime() - date1.getTime());
    return Math.ceil(timeDiff / (1000 * 3600 * 24));
  }
}
