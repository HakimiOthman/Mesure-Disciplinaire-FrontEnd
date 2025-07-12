import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmationService, MenuItem, MessageService } from 'primeng/api';
import { timeout } from 'rxjs';
import { GlobalDataService } from 'src/app/services/global-data.service';
import { SanctionService } from 'src/app/services/sanction.service';

@Component({
  selector: 'app-hr-sanction',
  templateUrl: './hr-sanction.component.html',
  styleUrls: ['./hr-sanction.component.css'],
  providers: [ConfirmationService, MessageService]
})
export class HrSanctionComponent {
  items: MenuItem[] = [];
  activeIndex: number = 0;
  visible: boolean = false;
  decision: string = "";
  santion?: number;
  isProcessed?: boolean;
  selectedOptions: string[] = [];
  isProcessing: boolean = false; // Add loading state

  constructor(
    private router: Router,
    private globalDataService: GlobalDataService,
    private sanctionService: SanctionService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) {}

  ngOnInit() {
    console.log("HrSanctionComponent: ngOnInit called")
    this.items = [
      {
        label: 'Demande',
        routerLink: 'request'
      },
      {
        label: 'Sanction',
        routerLink: 'employee-status'
      },
      {
        label: 'Confirmation',
        routerLink: 'decision-step'
      }
    ];
    this.activeIndex = 0;
  }

  async show(id: number, employeeId: string, isValidated: boolean | null) {
    console.log("HrSanctionComponent: show called with id:", id, "employeeId:", employeeId, "isValidated:", isValidated);
    this.isProcessed = isValidated == null ? false : true;
    this.activeIndex = 0;
    this.router.navigate(['dashboard/recieved-requests/' + this.items[this.activeIndex].routerLink]);
    this.visible = true;
    this.globalDataService.initilazeData({
      sanctionId: id,
      employeeId: employeeId,
      decision: null
    })
    this.santion = id;
  }

  handleClose() {
    console.log("HrSanctionComponent: handleClose called");
    window.history.back();
  }

  /**
   * Improved refuseSanction method to properly set validation status
   */
  refuseSanction(event: Event) {
    console.log("HrSanctionComponent: refuseSanction called with event:", event)
    
    if (this.isProcessing) {
      return; // Prevent multiple clicks
    }

    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: 'Êtes-vous sûr de vouloir refuser cette demande de sanction ?',
      icon: 'ti ti-exclamation-triangle',
      accept: () => {
        this.processRefusal();
      },
      reject: () => {
        console.log("HrSanctionComponent: Sanction refusal cancelled");
      }
    });
  }

  /**
   * Process sanction refusal with proper validation status
   */
  private processRefusal() {
    if (!this.santion) {
      this.messageService.add({
        severity: 'error',
        summary: 'Erreur',
        detail: 'ID de sanction manquant',
        life: 3000
      });
      return;
    }

    this.isProcessing = true;
    console.log("HrSanctionComponent: Processing refusal for sanction ID:", this.santion);

    // Call service to refuse sanction (validate: false, isCancelled: true)
    this.sanctionService.refuseSanction(this.santion, {
      validate: false,
      isCancelled: true
    }).subscribe({
      next: (data) => {
        console.log("HrSanctionComponent: Sanction refused successfully:", data);
        this.messageService.add({
          severity: 'success',
          summary: 'Rejet avec succès',
          detail: 'La demande a été refusée',
          life: 3000
        });
        
        setTimeout(() => {
          this.visible = false;
          this.refreshPage();
        }, 3000);
      },
      error: (error) => {
        console.error("HrSanctionComponent: Error refusing sanction:", error);
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: "Une erreur a suspendu l'opération",
          life: 3000
        });
        this.isProcessing = false;
      }
    });
  }

  onActiveIndexChange(event: any) {
    console.log("HrSanctionComponent: onActiveIndexChange called with event:", event);
    this.activeIndex = event;
    console.log('HrSanctionComponent: activeIndex changed to:', this.activeIndex)
  }

  nextStep() {
    console.log("HrSanctionComponent: nextStep called, current activeIndex:", this.activeIndex);
    if (this.activeIndex < this.items.length - 1) {
      this.activeIndex++;
      console.log("HrSanctionComponent: Moving to next step, new activeIndex:", this.activeIndex);
      this.router.navigate(['dashboard/recieved-requests/' + this.items[this.activeIndex].routerLink]);
    } else {
      console.log("HrSanctionComponent: Already at last step");
      this.messageService.add({
        severity: 'info',
        summary: 'Information',
        detail: 'Vous êtes déjà à la dernière étape',
        life: 2000
      });
    }
  }

  previousStep() {
    console.log("HrSanctionComponent: previousStep called, current activeIndex:", this.activeIndex);
    if (this.activeIndex > 0) {
      this.activeIndex--;
      console.log("HrSanctionComponent: Moving to previous step, new activeIndex:", this.activeIndex);
      this.router.navigate(['dashboard/recieved-requests/' + this.items[this.activeIndex].routerLink]);
    } else {
      console.log("HrSanctionComponent: Already at first step");
      this.messageService.add({
        severity: 'info',
        summary: 'Information',
        detail: 'Vous êtes déjà à la première étape',
        life: 2000
      });
    }
  }

  /**
   * Enhanced validateSanction method with proper EP handling
   */
  validateSanction(event: Event) {
    console.log("HrSanctionComponent: validateSanction called with event:", event);
    
    if (this.isProcessing) {
      return; // Prevent multiple clicks
    }

    // Get current data to check decision type
    this.globalDataService.currentData.subscribe(data => {
      console.log("HrSanctionComponent: Current data from GlobalDataService:", data);
      
      const isEpDecision = data.decision === 'ep';
      console.log("HrSanctionComponent: isEpDecision:", isEpDecision, "decision:", data.decision);
      
      // Different confirmation messages based on decision type
      const confirmMessage = isEpDecision 
        ? 'Êtes-vous sûr de vouloir valider cette sanction ? Une réunion d\'entretien préalable sera automatiquement programmée.'
        : 'Êtes-vous sûr de vouloir valider cette sanction ?';

      console.log("HrSanctionComponent: Showing confirmation dialog with message:", confirmMessage);

      this.confirmationService.confirm({
        target: event.target as EventTarget,
        message: confirmMessage,
        icon: 'ti ti-check-circle',
        accept: () => {
          console.log("HrSanctionComponent: Validation confirmed");
          
          if (isEpDecision) {
            this.processEpValidation(data);
          } else {
            this.processRegularValidation(data);
          }
        },
        reject: () => {
          console.log("HrSanctionComponent: Validation cancelled");
        }
      });
    });
  }

  /**
   * Process regular sanction validation (validate: true, isCancelled: false)
   */
  private processRegularValidation(data: any) {
    console.log("HrSanctionComponent: Processing regular validation for data:", data);
    
    if (!data.sanctionId) {
      this.messageService.add({
        severity: 'error',
        summary: 'Erreur',
        detail: 'ID de sanction manquant',
        life: 3000
      });
      return;
    }

    this.isProcessing = true;
    
    this.messageService.add({
      severity: 'info',
      summary: 'Traitement en cours',
      detail: 'Validation de la sanction...',
      life: 3000
    });

    // Call service to validate sanction (validate: true, isCancelled: false)
    this.sanctionService.validateSanction(data.sanctionId, {
      validate: true,
      isCancelled: false,
      send: this.selectedOptions.includes('gmail')
    }).subscribe({
      next: (response) => {
        console.log("HrSanctionComponent: Regular validation successful:", response);
        this.messageService.add({
          severity: 'success',
          summary: 'Validation réussie',
          detail: 'La sanction a été validée avec succès',
          life: 3000
        });
        
        setTimeout(() => {
          this.visible = false;
          this.refreshPage();
        }, 3000);
      },
      error: (error) => {
        console.error("HrSanctionComponent: Error in regular validation:", error);
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur de validation',
          detail: 'Erreur lors de la validation de la sanction',
          life: 3000
        });
        this.isProcessing = false;
      }
    });
  }

  /**
   * Process EP sanction validation with meeting creation
   */
  private processEpValidation(data: any) {
    console.log("HrSanctionComponent: Processing EP validation for data:", data);
    
    // Validate EP prerequisites
    if (!this.validateEpPrerequisites(data)) {
      console.log("EPPPPPPPPPPPP VALIDATION PREREQUIS");
      return;
    }

    const meetingDate = new Date(data.pvDate);
    
  
    this.executeEpValidation(data);
    
    
  }

  /**
   * Validate EP prerequisites
   */
  private validateEpPrerequisites(data: any): boolean {
    if (!data.pvDate) {
      console.log("HrSanctionComponent: pvDate is missing for EP decision");
      this.messageService.add({
        severity: 'warn',
        summary: 'Date de réunion requise',
        detail: 'Vous devez programmer une date de réunion pour un entretien préalable.',
        life: 5000
      });
      return false;
    }

    const meetingDate = new Date(data.pvDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (meetingDate <= today) {
      console.log("HrSanctionComponent: Meeting date is not in the future");
      this.messageService.add({
        severity: 'warn',
        summary: 'Date invalide',
        detail: 'La date de réunion doit être dans le futur.',
        life: 5000
      });
      return false;
    }

    if (!data.sanctionId) {
      this.messageService.add({
        severity: 'error',
        summary: 'Erreur',
        detail: 'ID de sanction manquant',
        life: 3000
      });
      return false;
    }

    return true;
  }

  /**
   * Execute EP validation (validate sanction + create meeting)
   */
  private executeEpValidation(data: any) {
    console.log("HrSanctionComponent: Executing EP validation");
    
    this.isProcessing = true;
    
    this.messageService.add({
      severity: 'info',
      summary: 'Traitement en cours',
      detail: 'Validation de la sanction et programmation de la réunion...',
      life: 3000
    });

    // First validate the sanction, then create the meeting
    const validationData = {
      sanctionId: data.sanctionId,
      validate: true,
      isCancelled: false,
      send: this.selectedOptions.includes('gmail'),
      meetingDate: data.pvDate
    };

    console.log("HrSanctionComponent: Calling EP validation service with data:", validationData);

    this.sanctionService.validateEpSanction(validationData).subscribe({
      next: (response) => {
        console.log("HrSanctionComponent: EP validation successful:", response);
        this.messageService.add({
          severity: 'success',
          summary: 'Validation EP réussie',
          detail: `Sanction validée et réunion programmée le ${this.formatMeetingDate(new Date(data.pvDate))}`,
          life: 5000
        });
        
        setTimeout(() => {
          this.visible = false;
          this.refreshPage();
        }, 4000);
      },
      error: (error) => {
        console.error("HrSanctionComponent: Error in EP validation:", error);
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur EP',
          detail: 'Erreur lors de la validation EP et de la programmation de la réunion',
          life: 3000
        });
        this.isProcessing = false;
      }
    });
  }

  /**
   * Format meeting date for display
   */
  private formatMeetingDate(date: Date): string {
    return new Intl.DateTimeFormat('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  }

  /**
   * Refresh the page
   */
  private refreshPage() {
    window.location.reload();
  }

  /**
   * Check if decision requires a meeting
   */
  private requiresMeeting(decision: string): boolean {
    return decision === 'ep';
  }
}