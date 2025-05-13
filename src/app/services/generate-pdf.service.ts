import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { SanctionPdfGeneratorComponent } from '../components/sanction/sanction-pdf-generator/sanction-pdf-generator.component';

@Injectable({
  providedIn: 'root'
})
export class GeneratePdfService {
  private generatePdfSubject = new BehaviorSubject<void>(undefined);
  private sanctionPdfGeneratorComponent: SanctionPdfGeneratorComponent | null = null;
  generatePdf$ = this.generatePdfSubject.asObservable();

  setComponent(component: SanctionPdfGeneratorComponent) {
    this.sanctionPdfGeneratorComponent = component;
    this.generatePdf$.subscribe(() => {
      if (this.sanctionPdfGeneratorComponent) {
        this.sanctionPdfGeneratorComponent.generatePdf();
      }
    });
  }

  triggerGeneratePdf() {
    console.log("Service: Generating PDF ")
    this.generatePdfSubject.next();
  }


}
