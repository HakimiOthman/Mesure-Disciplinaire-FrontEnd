import { Component, ChangeDetectionStrategy, TemplateRef, ViewChild, ChangeDetectorRef } from '@angular/core';
import { CalendarEvent, CalendarView, CalendarEventAction, CalendarEventTimesChangedEvent, } from 'angular-calendar';

import { addDays, addHours, endOfDay, endOfMonth, isSameDay, isSameMonth, startOfDay, subDays } from 'date-fns';
import { SanctionService } from 'src/app/services/sanction.service';
import { EventColor } from 'calendar-utils';
import { Subject, firstValueFrom, take } from 'rxjs';
import { EmployeeService } from 'src/app/services/employee.service';
import { HrSanctionComponent } from '../../sanction/hr-sanction/hr-sanction.component';
import { MenuItem } from 'primeng/api';
import { GlobalDataService } from 'src/app/services/global-data.service';
import { Router, RouterOutlet } from '@angular/router';
import { AuthService } from 'src/app/services/auth.service';
import { DecisionStepComponent } from '../decision-step/decision-step.component';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { SanctionReportPdfGeneratorComponent } from '../sanction-report-pdf-generator/sanction-report-pdf-generator.component';


const colors: Record<string, EventColor> = {
  red: {
    primary: '#ad2121',
    secondary: '#FAE3E3',
  },
  blue: {
    primary: '#1e90ff',
    secondary: '#D1E8FF',
  },
  yellow: {
    primary: '#e3bc08',
    secondary: '#FDF1BA',
  },
};



@Component({
  selector: 'app-meeting-management',
  templateUrl: './meeting-management.component.html',
  styleUrls: ['./meeting-management.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [
    `
      h3 {
        margin: 0 0 10px;
      }

      pre {
        background-color: #f5f5f5;
        padding: 15px;
      }
    `,
  ],
})
export class MeetingManagementComponent {
  viewDate: Date = new Date();
  visible: boolean = false;
  reportData = {
    employee: '',
    representantTE: '',
    datetimeMeeting: new Date(),
    titleAr: '',
    statment: ''
  }
  datetimeMeeting: Date | undefined;
  activeIndex: number = 0;
  isProcessed?: boolean;
  // @ViewChild(HrSanctionComponent) hrSanctionComponent?: HrSanctionComponent;
  @ViewChild('modalContent', { static: true }) modalContent?: TemplateRef<any>;
  @ViewChild(RouterOutlet) outlet!: RouterOutlet;
  errorMessage: string | undefined;
  get pdfGenerator(): SanctionReportPdfGeneratorComponent | null {
    const component = this.outlet?.component;
    if (component instanceof SanctionReportPdfGeneratorComponent) {
      return component;
    }
    return null;
  }
  get decisionStepComponent(): DecisionStepComponent | null {
    const component = this.outlet?.component;
    if (component instanceof DecisionStepComponent) {
      return component;
    }
    return null;
  }
  view: CalendarView = CalendarView.Month;
  currentSanctionRequest: any = undefined;
  items!: MenuItem[];
  CalendarView = CalendarView;
  notOkey: boolean = false
  modalData?: {
    action: string;
    event: CalendarEvent;
  };

  actions: CalendarEventAction[] = [
    {
      label: '<i class="ti ti-checks ms-2"></i> <span class="fw-semibold fs-4 me-2"> Valider </span>',
      a11yLabel: 'Valider',
      onClick: ({ event }: { event: CalendarEvent }): void => {
        //this.showValidation( event.id );
        this.selectEvent(event.id);
      },
      cssClass: 'fs-6 text-success'
    },
    {
      label: '<i class="ti ti-x"></i> <span class="fw-semibold fs-4">Refuser</span>',
      a11yLabel: 'Refuser',
      onClick: ({ event }: { event: CalendarEvent }): void => {
        this.events = this.events.filter((iEvent) => iEvent !== event);
        this.handleEvent('Deleted', event);
      },
      cssClass: 'fs-6 text-danger'
    },
  ];

  refresh = new Subject<void>();


  events: CalendarEvent[] = [
  ];
  meetings: any[] = [];
  activeDayIsOpen: boolean = false;
  selectedMeeting?: any;
  initialData?: any;
  constructor(private auth: AuthService, private router: Router, private sanctionService: SanctionService, private cdr: ChangeDetectorRef, private employeeService: EmployeeService, private globalDataService: GlobalDataService) { }
  async ngOnInit() {
    this.items = [
      {
        label: 'Informations Rapport',
        routerLink: 'meeting-report'
      },
      {
        label: 'Decision',
        routerLink: 'employee-status'
      },
      {
        label: 'Confirmation',
        routerLink: 'decision-step'
      }
    ];

    this.activeIndex = 0;


    this.fetchMeetings();
    this.datetimeMeeting = new Date('2024-08-07T14:30:00');
    console.log(this.datetimeMeeting);
  }

  fetchMeetings() {
    const userRole = this.auth.getUserRole();
    const userBU = this.auth.getUserBU();
    this.sanctionService.getMeetingsBasedOnRole(userRole, userBU).subscribe((data) => {
      this.meetings = data;
      data.forEach((meeting: any) => {
        this.events = [
          ...this.events,
          {
            start: new Date(meeting.meeting_Date),
            title: `avec Mr/Mme ${meeting.sanction.employeeName} ( ${meeting.sanction.faultTitle} )`,
            actions: this.actions,
            id: meeting.id

          }

        ]
      })
      this.cdr.detectChanges();
      //console.log("Meeting ==============> ", this.meetings)
    }, (error) => {
      console.log(error);
    });
  }

  dayClicked({ date, events }: { date: Date; events: CalendarEvent[] }): void {
    if (isSameMonth(date, this.viewDate)) {
      if (
        (isSameDay(this.viewDate, date) && this.activeDayIsOpen === true) ||
        events.length === 0
      ) {
        this.activeDayIsOpen = false;
      } else {
        this.activeDayIsOpen = true;
      }
      this.viewDate = date;
    }
  }

  showValidation(meetingId: number | string | undefined) {
    this.selectedMeeting = this.meetings.find((meeting) => meeting.id === meetingId);
    this.getInitialInfo(this.selectedMeeting.sanction.id)
    const firstName = this.initialData.userAr?.first_Name ? this.initialData.userAr?.first_Name : '';
    const lastName = this.initialData.userAr?.last_Name ? this.initialData.userAr?.last_Name : '';
    const titleAr = this.initialData.titleAr ? this.initialData.titleAr : '';
    this.reportData = {
      employee: firstName + ' ' + lastName,
      representantTE: '',
      datetimeMeeting: new Date(this.selectedMeeting.meeting_Date),
      titleAr: titleAr,
      statment: ''
    }

    this.visible = true;
  }

  getInitialInfo(sanctionId: number) {
    this.employeeService.getArabicInfo(sanctionId).subscribe((data) => {
      this.initialData = data
      console.log(this.initialData)
    }, (error) => {
      console.log(error)
    })
  }
  eventTimesChanged({
    event,
    newStart,
    newEnd,
  }: CalendarEventTimesChangedEvent): void {
    this.events = this.events.map((iEvent) => {
      if (iEvent === event) {
        return {
          ...event,
          start: newStart,
          end: newEnd,
        };
      }
      return iEvent;
    });
    this.handleEvent('Dropped or resized', event);
  }

  initializeReport() {
    if (this.reportData.employee == '' ||
      this.reportData.representantTE == '' || this.reportData.statment == '' ||
      this.reportData.titleAr == '') {
      this.notOkey = true;
    }

    else {
      this.notOkey = false;
    }
  }

  handleEvent(action: string, event: CalendarEvent): void {
    this.modalData = { event, action };
  }

  addEvent(): void {
    this.events = [
      ...this.events,
      {
        title: 'New event',
        start: startOfDay(new Date()),
        end: endOfDay(new Date()),
        color: colors['red'],
        draggable: true,
        resizable: {
          beforeStart: true,
          afterEnd: true,
        },
      },
    ];
  }
  initilzeEvents(meetings: CalendarEvent[]) {
    this.events = [
      ...this.events,
      ...meetings
    ];
  }

  deleteEvent(eventToDelete: CalendarEvent) {
    this.events = this.events.filter((event) => event !== eventToDelete);
  }

  setView(view: CalendarView) {
    this.view = view;
  }

  closeOpenMonthViewDay() {
    this.activeDayIsOpen = false;
  }

  selectEvent(meetingId: string | number | undefined) {
    this.selectedMeeting = this.meetings.find((meeting) => meeting.id === meetingId);
    this.sanctionService.getSanctionRequestById(this.selectedMeeting.sanction.id).subscribe((sanctionRequest: any) => {
      this.globalDataService.updateUserId(sanctionRequest.employeeId);
    });
    this.globalDataService.updateSanctionId(this.selectedMeeting.sanction.id)
    this.globalDataService.upDateTimeMeeting(this.selectedMeeting.meeting_Date)
    this.visible = true;
  }

  nextStep() {
    if (this.activeIndex < this.items.length - 1) {
      this.globalDataService.response$.pipe(take(1)).subscribe((response) => {
        if (response === true) {
          alert('You must validate the current step.');
          return;
        }

        if (this.activeIndex === this.items.length - 2) {
          this.globalDataService.currentData.pipe(take(1)).subscribe(globalData => {
            const decisionPayload = {
              SanctionId: globalData.sanctionId,
              EmployeeNewStatus: globalData.decision,
              Decision_Date: new Date(),
              MeetingId: this.selectedMeeting.id || null,
            };

            this.sanctionService.addDecision(decisionPayload).subscribe({
              next: (res: any) => {
                console.log('Decision inserted:', res);
                // 🔁 Update Meeting with the new DecisionId
                this.sanctionService.updateMeeeting(this.selectedMeeting.id, res.id).subscribe(() => {
                  this.activeIndex++;
                  this.router.navigate(['dashboard/meeting-management/' + this.items[this.activeIndex].routerLink]);
                });
              },
              error: (err: { message: string; }) => {
                alert('Error inserting decision: ' + err.message);
              }
            });
          });
        }
        else {
          this.activeIndex++;
          this.router.navigate(['dashboard/meeting-management/' + this.items[this.activeIndex].routerLink]);
        }
      });
    } else if (this.activeIndex === this.items.length - 1) {
      const decisionComp = this.decisionStepComponent;
      if (!decisionComp) {
        alert('Decision step component is not loaded');
        return;
      }

      const selectedOptions = decisionComp.selectedOptions;
      console.log('Selected options:', selectedOptions);

      // if (selectedOptions.includes('gmail')) {
      //   console.log("📧 Send via Gmail");
      //   this.sanctionService.sendDecisionByEmail().subscribe();
      // }

      // if (selectedOptions.includes('whatsapp')) {
      //   console.log("📲 Send via WhatsApp");
      //   // implement WhatsApp sending logic
      // }

      // if (selectedOptions.includes('download')) {
      //   console.log("⬇️ Trigger PDF download");
      //   this.downloadPDF();
      // }

      alert("✅ All selected actions completed.");
      this.router.navigate(['dashboard/meeting-management/']);

    }


  }
  downloadPDF(): void {
    try {
      const pdfGen = this.pdfGenerator;
      if (pdfGen) {
        pdfGen.generatePdf();
      } else {
        console.error("PDF generator component not found in router outlet.");
        this.errorMessage = "Le générateur PDF n'est pas disponible.";
      }
    } catch (error) {
      console.error('Erreur lors de la génération du PDF:', error);
      this.errorMessage = "Échec de la génération du PDF.";
    }
  }


  previousStep() {
    if (this.activeIndex > 0) {
      this.activeIndex--;
      this.router.navigate(['dashboard/meeting-management/' + this.items[this.activeIndex].routerLink]);
    } else {
      alert('This is the first step.');
    }
  }


  // // Maintain Sanction  decision 
  // async show(id : number){

  //     await this.getSanctionRequest(id);
  //     // this.hrSanctionComponent?.show(id , , this.currentSanctionRequest.validate);
  // }

  // getSanctionRequest(sanctionRequestId: number): void {
  //   this.sanctionService.getSanctionRequestById(sanctionRequestId).subscribe(
  //     (sanctionRequest: any) => {
  //       this.currentSanctionRequest = sanctionRequest;
  //       console.log(this.currentSanctionRequest);
  //       // Assuming you want to call hrSanctionComponent's show method here
  //       this.hrSanctionComponent?.show(sanctionRequest.id, sanctionRequest.employeeId , sanctionRequest.validate);
  //     },
  //     (error: any) => {
  //       console.error('Error retrieving sanction request:', error);
  //     }
  //   );
  // }
}
