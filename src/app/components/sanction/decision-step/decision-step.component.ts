import { Component, ViewChild, AfterViewInit, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SanctionService } from 'src/app/services/sanction.service';
import { SanctionPdfGeneratorComponent } from '../sanction-pdf-generator/sanction-pdf-generator.component';
import { GlobalDataService } from 'src/app/services/global-data.service';
import { EmployeeService } from 'src/app/services/employee.service';
import { Observable, Subject } from 'rxjs';
import { takeUntil, catchError, finalize, tap } from 'rxjs/operators';

// Interfaces pour la sécurité des types
interface Employee {
  cin: string;
  titleAr: string;
  userAr: {
    first_Name: string;
    last_Name: string;
  };
}

interface SanctionData {
  sanctionId: number;
  decision: string;
  pvDate?: Date;
  isEpDecision?: boolean;
  meetingDate?: Date;
}

interface ValidationResult {
  SanctionId: number;
  MeetingDate?: Date;
}

interface MeetingValidationResult {
  success: boolean;
  meetingId?: number;
  meetingDate?: Date;
  message?: string;
}

@Component({
  selector: 'app-decision-step',
  templateUrl: './decision-step.component.html',
  styleUrls: ['./decision-step.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DecisionStepComponent implements OnInit, AfterViewInit, OnDestroy {
  // Propriétés du composant
  src = 'assets/images/logos/TE-Connectivity-logo.png';
  file?: File;
  number: string = '212708135115';
  employee?: Employee;
  userAr?: string;
  cin?: string;
  fault?: string;
  decision?: string;
  pvDate?: Date;
  selectedOptions: string[] = [];
  visible: boolean = false;
  qrCode?: string;
  loading: boolean = false;
  processingValidation: boolean = false;
  errorMessage?: string;
  successMessage?: string;
  
  // Nouvelles propriétés pour la gestion améliorée des réunions EP
  isEpDecision: boolean = false;
  meetingScheduled: boolean = false;
  meetingDetails?: {
    id: number;
    date: Date;
    status: string;
  };

  // Sujet de destruction pour la gestion des abonnements
  private destroy$ = new Subject<void>();

  @ViewChild(SanctionPdfGeneratorComponent, { static: false }) pdfGenerator?: SanctionPdfGeneratorComponent;

  constructor(
    private route: ActivatedRoute,
    private sanctionService: SanctionService,
    private globalDataService: GlobalDataService,
    private employeeService: EmployeeService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    console.log('DecisionStepComponent: ngOnInit called');
    this.initializeData();
    this.setupValidationListener();
  }

  ngAfterViewInit(): void {
    console.log('Decision step component view initialized');
    this.cdr.detectChanges();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Initialiser les données du composant depuis le service global
   */
  private initializeData(): void {
    console.log('DecisionStepComponent: Initializing data...');
    this.globalDataService.currentData
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data: SanctionData) => {
          console.log('DecisionStepComponent: Received data from GlobalDataService:', data);
          this.handleSanctionData(data);
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Error loading sanction data:', error);
          this.errorMessage = 'Erreur lors du chargement des données de sanction. Veuillez réessayer.';
          this.cdr.detectChanges();
        }
      });
  }

  /**
   * Gérer les données de sanction depuis le service global
   */
  private handleSanctionData(data: SanctionData): void {
    console.log('DecisionStepComponent: Handling sanction data:', data);
    
    if (data.sanctionId) {
      console.log('DecisionStepComponent: Loading employee data for sanctionId:', data.sanctionId);
      this.loadEmployeeData(data.sanctionId);
    }
    
    if (data.decision) {
      this.decision = data.decision;
      this.isEpDecision = data.decision === 'ep';
      console.log('DecisionStepComponent: Decision set to:', this.decision, 'isEpDecision:', this.isEpDecision);
    }
    
    if (data.pvDate) {
      this.pvDate = data.pvDate;
      console.log('DecisionStepComponent: pvDate set to:', this.pvDate);
    }
    
    if (data.isEpDecision) {
      this.isEpDecision = data.isEpDecision;
      console.log('DecisionStepComponent: isEpDecision explicitly set to:', this.isEpDecision);
    }
    
    if (data.meetingDate) {
      this.pvDate = data.meetingDate;
      console.log('DecisionStepComponent: meetingDate set to pvDate:', this.pvDate);
    }
  }

  /**
   * Charger les données de l'employé basées sur l'ID de sanction
   */
  private loadEmployeeData(sanctionId: number): void {
    console.log('DecisionStepComponent: Loading employee data for sanctionId:', sanctionId);
    this.loading = true;
    this.getEmployee(sanctionId)
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (employeeData: any) => {
          console.log('DecisionStepComponent: Employee data loaded:', employeeData);
          this.employee = employeeData;
          this.fault = employeeData.titleAr;
          this.cin = employeeData.cin;
          this.userAr = `${employeeData.userAr.first_Name} ${employeeData.userAr.last_Name}`;
        },
        error: (error) => {
          console.error('Error loading employee data:', error);
          this.errorMessage = 'Erreur lors du chargement des données de l\'employé. Veuillez réessayer.';
        }
      });
  }

  /**
   * Configurer l'écouteur de validation depuis le composant HR
   */
  private setupValidationListener(): void {
    console.log('DecisionStepComponent: Setting up validation listener...');
    this.globalDataService.invokedFunction$
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          console.log('DecisionStepComponent: Validation triggered from GlobalDataService:', data);
          if (data !== null) {
            this.ValidateSanction();
          }
        }
      });
  }

  /**
   * Méthode principale de validation - appelée depuis le composant HR
   * Améliorée pour une meilleure gestion des décisions EP
   */
  async ValidateSanction(): Promise<void> {
    console.log('DecisionStepComponent: ValidateSanction called');
    console.log('DecisionStepComponent: Current state - decision:', this.decision, 'isEpDecision:', this.isEpDecision, 'pvDate:', this.pvDate);
    
    try {
      this.processingValidation = true;
      this.errorMessage = undefined;
      this.successMessage = undefined;
      this.cdr.detectChanges();

      // Validation préalable pour les décisions EP
      if (this.isEpDecision) {
        console.log('DecisionStepComponent: Validating EP requirements...');
        const epValidation = this.validateEpRequirements();
        if (!epValidation.isValid) {
          console.log('DecisionStepComponent: EP validation failed:', epValidation.message);
          this.errorMessage = epValidation.message;
          return;
        }
        console.log('DecisionStepComponent: EP validation passed');
      }

      if (!this.pdfGenerator) {
        console.error('DecisionStepComponent: PDF generator not available');
        throw new Error("Générateur PDF non disponible.");
      }

      const send = this.selectedOptions.includes('gmail');
      console.log('DecisionStepComponent: Send email option:', send);
      
      let file: File;

      try {
        console.log('DecisionStepComponent: Generating PDF...');
        file = await this.pdfGenerator.generatePdf();
        console.log('DecisionStepComponent: PDF generated successfully');
      } catch (pdfError) {
        console.error('DecisionStepComponent: PDF generation failed:', pdfError);
        throw new Error("Échec de la génération du PDF. Veuillez réessayer.");
      }

      console.log('DecisionStepComponent: Calling processValidation...');
      // await this.processValidation(send, file);

    } catch (error) {
      console.error('Error in ValidateSanction:', error);
      this.errorMessage = error instanceof Error ? error.message : 'Une erreur inattendue s\'est produite.';
    } finally {
      this.processingValidation = false;
      this.cdr.detectChanges();
    }
  }

  /**
   * Validation spécifique pour les exigences EP
   */
  private validateEpRequirements(): { isValid: boolean; message?: string } {
    console.log('DecisionStepComponent: validateEpRequirements called with pvDate:', this.pvDate);
    
    if (!this.pvDate) {
      return {
        isValid: false,
        message: 'Une date de réunion est requise pour un entretien préalable.'
      };
    }

    const meetingDate = new Date(this.pvDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    console.log('DecisionStepComponent: Comparing dates - meetingDate:', meetingDate, 'today:', today);

    if (meetingDate <= today) {
      return {
        isValid: false,
        message: 'La date de réunion doit être dans le futur.'
      };
    }

    // Vérifier que la date n'est pas un week-end (optionnel)
    const dayOfWeek = meetingDate.getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      return {
        isValid: false,
        message: 'La date de réunion ne peut pas être un week-end.'
      };
    }

    console.log('DecisionStepComponent: EP requirements validation passed');
    return { isValid: true };
  }

  /**
   * Traiter la validation - ajouter une réunion uniquement pour les décisions EP
   */
  // private async processValidation(send: boolean, file: File): Promise<void> {
  //   console.log('DecisionStepComponent: processValidation called with send:', send);
    
  //   return new Promise((resolve, reject) => {
  //     this.globalDataService.currentData
  //       .pipe(takeUntil(this.destroy$))
  //       .subscribe({
  //         next: (data: SanctionData) => {
  //           console.log('DecisionStepComponent: processValidation received data:', data);
            
  //           if (!data.sanctionId) {
  //             console.error('DecisionStepComponent: Missing sanctionId in data');
  //             reject(new Error('Données de sanction requises manquantes.'));
  //             return;
  //           }

  //           // Traiter la réunion uniquement pour les décisions EP
  //           console.log('DecisionStepComponent: Checking decision type - data.decision:', data.decision, 'this.isEpDecision:', this.isEpDecision);
            
  //           if (data.decision === 'ep' || this.isEpDecision) {
  //             console.log('DecisionStepComponent: Processing EP meeting...');
  //             this.processMeetingWithEnhancedValidation(data, file, send, resolve, reject);
  //           } else {
  //             console.log('DecisionStepComponent: Processing non-EP validation...');
  //             // Pour les autres décisions, valider la sanction sans ajouter de décision
  //             this.validateSanctionOnly(data.sanctionId, send, file)
  //               .then(resolve)
  //               .catch(reject);
  //           }
  //         },
  //         error: (error) => {
  //           console.error('DecisionStepComponent: Error in processValidation subscription:', error);
  //           reject(error);
  //         }
  //       });
  //   });
  // }

  /**
   * Traitement amélioré de la réunion pour les décisions EP
   */
  private processMeetingWithEnhancedValidation(
    data: SanctionData, 
    file: File, 
    send: boolean, 
    resolve: Function, 
    reject: Function
  ): void {
    console.log('DecisionStepComponent: processMeetingWithEnhancedValidation called');
    console.log('DecisionStepComponent: Data:', data);
    console.log('DecisionStepComponent: pvDate:', this.pvDate);
    
    if (!this.pvDate) {
      console.error('DecisionStepComponent: Missing pvDate for EP decision');
      reject(new Error('La date de réunion est requise pour une décision d\'entretien préalable.'));
      return;
    }

    // Préparer les données de la réunion avec validation supplémentaire
    const meetingData: ValidationResult = {
      SanctionId: data.sanctionId,
      MeetingDate: this.pvDate
    };

    // Log pour le débogage
    console.log('DecisionStepComponent: Programmation de réunion EP:', {
      sanctionId: data.sanctionId,
      meetingDate: this.pvDate,
      decision: data.decision,
      meetingData: meetingData
    });

    this.successMessage = 'Programmation de la réunion d\'entretien préalable en cours...';
    this.cdr.detectChanges();

    console.log('DecisionStepComponent: Calling sanctionService.addMeeting...');
    
    this.sanctionService.addMeeting(meetingData, file, send)
      .pipe(
        takeUntil(this.destroy$),
        tap(response => {
          // Log de la réponse pour le débogage
          console.log('DecisionStepComponent: Réponse de programmation de réunion:', response);
        })
      )
      .subscribe({
        next: (response: MeetingValidationResult) => {
          console.log('DecisionStepComponent: Réunion ajoutée avec succès:', response);
          
          // Mettre à jour l'état de la réunion
          this.meetingScheduled = true;
          if (response.meetingId && response.meetingDate) {
            this.meetingDetails = {
              id: response.meetingId,
              date: new Date(response.meetingDate),
              status: 'programmée'
            };
          }

          this.successMessage = `Réunion d'entretien préalable programmée avec succès pour le ${this.formatMeetingDate(this.pvDate!)}`;
          this.handlePostValidationActions(file);
          
          setTimeout(() => {
            this.router.navigate(['/dashboard/recieved-requests']);
          }, 3000);
          
          resolve(response);
        },
        error: (error) => {
          console.error('DecisionStepComponent: Erreur lors de l\'ajout de la réunion:', error);
          this.meetingScheduled = false;
          
          // Message d'erreur plus spécifique
          const errorMessage = error.error?.message || error.message || 'Échec de la programmation de la réunion. Veuillez réessayer.';
          this.errorMessage = errorMessage;
          this.cdr.detectChanges();
          reject(new Error(errorMessage));
        }
      });
  }

  /**
   * Valider la sanction sans ajouter de décision
   */
  // private async validateSanctionOnly(sanctionId: number, send: boolean, file: File): Promise<void> {
  //   console.log('DecisionStepComponent: validateSanctionOnly called with sanctionId:', sanctionId);
    
  //   return new Promise((resolve, reject) => {
  //     this.sanctionService.validateSanction(sanctionId)
  //       .pipe(takeUntil(this.destroy$))
  //       .subscribe({
  //         next: (response) => {
  //           console.log('DecisionStepComponent: Sanction validée avec succès:', response);
  //           this.successMessage = 'Sanction validée avec succès !';
  //           this.handlePostValidationActions(file);
  //           setTimeout(() => {
  //             this.router.navigate(['/dashboard/recieved-requests']);
  //           }, 2000);
  //           resolve(response);
  //         },
  //         error: (error) => {
  //           console.error('DecisionStepComponent: Erreur lors de la validation de la sanction:', error);
  //           reject(new Error('Échec de la validation de la sanction. Veuillez réessayer.'));
  //         }
  //       });
  //   });
  // }

  /**
   * Gérer les actions après une validation réussie
   */
  private handlePostValidationActions(file: File): void {
    console.log('DecisionStepComponent: handlePostValidationActions called');
    if (this.selectedOptions.includes('download')) {
      this.generatePdf();
    }
    if (this.selectedOptions.includes('whatsapp')) {
      this.sendMessageViaWtsp(file);
    }
  }

  /**
   * Formater la date de réunion pour l'affichage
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
   * Générer un PDF
   */
  generatePdf(): void {
    try {
      if (this.pdfGenerator) {
        this.pdfGenerator.generatePdf();
      } else {
        console.error("Impossible de générer le PDF. pdfGenerator est indéfini.");
        this.errorMessage = "Le générateur PDF n'est pas disponible.";
      }
    } catch (error) {
      console.error('Erreur lors de la génération du PDF:', error);
      this.errorMessage = "Échec de la génération du PDF.";
    }
  }

  /**
   * Générer un code QR WhatsApp
   */
  generateWtspQrCode(): void {
    if (this.selectedOptions.includes('whatsapp')) {
      this.visible = true;
      this.loading = true;
      this.cdr.detectChanges();

      if (!this.qrCode) {
        this.sanctionService.generateQrCode()
          .pipe(
            takeUntil(this.destroy$),
            finalize(() => {
              this.loading = false;
              this.cdr.detectChanges();
            })
          )
          .subscribe({
            next: (data) => {
              this.qrCode = data.qrCodeData;
            },
            error: (error) => {
              console.error('Erreur lors de la génération du code QR:', error);
              this.errorMessage = 'Échec de la génération du code QR pour WhatsApp.';
              this.visible = false;
            }
          });
      } else {
        this.loading = false;
      }
    }
  }

  /**
   * Envoyer un message via WhatsApp
   */
  async sendMessageViaWtsp(file: File): Promise<void> {
    try {
      const message = this.prepareMsg();

      this.sanctionService.sendViaWtsp(this.number, message, file)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (response) => {
            console.log('Message envoyé via WhatsApp:', response);
            this.successMessage = 'Message envoyé via WhatsApp avec succès !';
            setTimeout(() => {
              window.location.reload();
            }, 2000);
          },
          error: (error) => {
            console.error('Erreur lors de l\'envoi du message via WhatsApp:', error);
            this.errorMessage = 'Échec de l\'envoi du message via WhatsApp.';
          }
        });
    } catch (error) {
      console.error('Erreur lors de la préparation du message WhatsApp:', error);
      this.errorMessage = 'Échec de la préparation du message WhatsApp.';
    }
  }

  /**
   * Sauvegarder les entrées utilisateur
   */
  saveInputs(): void {
    try {
      if (!this.employee) {
        this.errorMessage = 'Les données de l\'employé ne sont pas disponibles.';
        return;
      }

      if (this.fault) {
        this.employee.titleAr = this.fault;
      }
      if (this.cin) {
        this.employee.cin = this.cin;
      }
      if (this.userAr) {
        const parts = this.userAr.split(' ');
        this.employee.userAr = {
          first_Name: parts[0] || '',
          last_Name: parts.slice(1).join(' ') || ''
        };
      }

      console.log("Données de l'employé sauvegardées: ", this.employee);
      this.successMessage = 'Données de l\'employé sauvegardées avec succès !';
      this.cdr.detectChanges();

    } catch (error) {
      console.error('Erreur lors de la sauvegarde des entrées:', error);
      this.errorMessage = 'Échec de la sauvegarde des données de l\'employé.';
      this.cdr.detectChanges();
    }
  }

  /**
   * Obtenir les données de l'employé
   */
  getEmployee(sanctionId: number): Observable<Employee> {
    return this.employeeService.getArabicInfo(sanctionId);
  }

  /**
   * Préparer le message WhatsApp
   */
  prepareMsg(): string {
    if (!this.employee || !this.decision) {
      throw new Error('Données requises manquantes pour la préparation du message.');
    }

    let baseMessage = `السيد/السيدة ${this.employee.userAr.first_Name} ${this.employee.userAr.last_Name}،

نود إبلاغكم بأنه قد تم اتخاذ إجراء عقابي ضدكم بسبب مخالفتكم لقوانين العمل. العقوبة المفروضة هي ${this.decision}.`;

    // Ajouter des informations spécifiques pour les décisions EP
    if (this.isEpDecision && this.pvDate) {
      const meetingDateStr = this.formatMeetingDate(this.pvDate);
      baseMessage += `

كما نود إعلامكم بأنه تم تحديد موعد لاجتماع مسبق في ${meetingDateStr}. يرجى الحضور في الوقت المحدد.`;
    }

    baseMessage += `

نرجو منكم الالتزام بالقوانين والتعليمات المقررة لتجنب أي إجراءات مستقبلية.

شكراً لتفهمكم.`;

    return baseMessage;
  }

  /**
   * Gérer les événements de changement de case à cocher
   */
  onCheckboxChange(event: Event): void {
    try {
      const inputElement = event.target as HTMLInputElement;
      const id = inputElement.id;

      if (!id) return;

      if (inputElement.checked) {
        if (!this.selectedOptions.includes(id)) {
          this.selectedOptions.push(id);
        }
      } else {
        const index = this.selectedOptions.indexOf(id);
        if (index > -1) {
          this.selectedOptions.splice(index, 1);
        }
      }

      // Gérer les actions spécifiques
      if (id === 'whatsapp') {
        this.generateWtspQrCode();
      }
      if (id === 'download') {
        this.generatePdf();
      }

      console.log("Options sélectionnées:", this.selectedOptions);
      this.cdr.detectChanges();

    } catch (error) {
      console.error('Erreur lors de la gestion du changement de case à cocher:', error);
      this.errorMessage = 'Erreur lors de la mise à jour de la sélection.';
      this.cdr.detectChanges();
    }
  }

  /**
   * Vérifier si toutes les données requises sont disponibles
   */
  get isDataComplete(): boolean {
    return !!(this.employee?.userAr && this.employee?.titleAr && this.employee?.cin);
  }

  /**
   * Vérifier si la réunion EP est requise et valide
   */
  get isEpMeetingValid(): boolean {
    if (!this.isEpDecision) return true;
    return !!(this.pvDate && this.validateEpRequirements().isValid);
  }

  /**
   * Obtenir le statut de la réunion pour l'affichage
   */
  get meetingStatusDisplay(): string {
    if (!this.isEpDecision) return '';
    if (!this.pvDate) return 'Date de réunion requise';
    if (this.meetingScheduled) return 'Réunion programmée';
    return `Réunion prévue le ${this.formatMeetingDate(this.pvDate)}`;
  }

  /**
   * Effacer les messages
   */
  clearMessages(): void {
    this.errorMessage = undefined;
    this.successMessage = undefined;
    this.cdr.detectChanges();
  }
}

