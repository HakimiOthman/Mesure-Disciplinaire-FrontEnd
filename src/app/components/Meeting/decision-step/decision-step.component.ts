import { Component, ViewChild, AfterViewInit, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { SanctionService } from 'src/app/services/sanction.service';
import { takeUntil, catchError, finalize, tap } from 'rxjs/operators';
import { RouterOutlet } from '@angular/router';
import { SanctionReportPdfGeneratorComponent } from '../sanction-report-pdf-generator/sanction-report-pdf-generator.component';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-decision-step',
  templateUrl: './decision-step.component.html',
  styleUrls: ['./decision-step.component.css']
})
export class DecisionStepComponent {
  selectedOptions: string[] = [];
  number: string = '212708135115';
  userAr?: string;
  cin?: string;
  fault?: string;
  decision?: string;
  pvDate?: Date;
  visible: boolean = false;
  qrCode?: string;
  loading: boolean = false;
  processingValidation: boolean = false;
  errorMessage?: string;
  successMessage?: string;
  private destroy$ = new Subject<void>();
    @ViewChild(SanctionReportPdfGeneratorComponent, { static: false }) pdfGenerator?: SanctionReportPdfGeneratorComponent;
  

  // @ViewChild(RouterOutlet) outlet!: RouterOutlet;
  globalDataService: any;
  // get pdfGenerator(): SanctionReportPdfGeneratorComponent | null {
  //   const component = this.outlet?.component;
  //   if (component instanceof SanctionReportPdfGeneratorComponent) {
  //     return component;
  //   }
  //   return null;
  // }
  constructor(private sanctionService: SanctionService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
  }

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
        console.log("PDDDDFFFFFF");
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
  // async sendMessageViaWtsp(file: File): Promise<void> {
  //   try {
  //     const message = this.prepareMsg();

  //     this.sanctionService.sendViaWtsp(this.number, message, file)
  //       .pipe(takeUntil(this.destroy$))
  //       .subscribe({
  //         next: (response) => {
  //           console.log('Message envoyé via WhatsApp:', response);
  //           this.successMessage = 'Message envoyé via WhatsApp avec succès !';
  //           setTimeout(() => {
  //             window.location.reload();
  //           }, 2000);
  //         },
  //         error: (error) => {
  //           console.error('Erreur lors de l\'envoi du message via WhatsApp:', error);
  //           this.errorMessage = 'Échec de l\'envoi du message via WhatsApp.';
  //         }
  //       });
  //   } catch (error) {
  //     console.error('Erreur lors de la préparation du message WhatsApp:', error);
  //     this.errorMessage = 'Échec de la préparation du message WhatsApp.';
  //   }
  // }
  prepareMsg() {
  // Get the current decision info (adapt to your actual data source)
  const decision = this.globalDataService.currentDataValue?.decision || 'no decision';
  const employeeName = this.globalDataService.currentDataValue?.employeeName || 'User';

  // Prepare the message text
  const message = `Hello ${employeeName}, your decision status is: ${decision}. Please check your email or system for more details.`;

  // Encode the message for URL
  const encodedMsg = encodeURIComponent(message);

  // WhatsApp URL (using wa.me)
  // Optionally add phone number after wa.me/ (international format without +)
  const whatsappUrl = `https://wa.me/?text=${encodedMsg}`;

  // Open WhatsApp (web or mobile)
  window.open(whatsappUrl, '_blank');
}

}
