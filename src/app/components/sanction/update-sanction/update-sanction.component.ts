import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { SanctionService } from 'src/app/services/sanction.service';
import { MessageService, ConfirmationService } from 'primeng/api';
import { AbstractControl, FormControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { FilePondInitialFile, FilePondOptions } from 'filepond';
import { Employee } from 'src/app/models/employee';
import { EmployeeService } from 'src/app/services/employee.service';
import { UserService } from 'src/app/services/user.service';

@Component({
  selector: 'app-sanction-update',
  templateUrl: './update-sanction.component.html',
  styleUrls: ['./update-sanction.component.css'],
  providers: [MessageService, ConfirmationService]
})
export class UpdateSanctionComponent implements OnInit {
  sanctionForm!: FormGroup;
  selectedSanction: any;
  pondOptions = {
    labelIdle: 'Glissez & déposez votre fichier ou <span class="filepond--label-action"> Parcourir </span>'
  };
  uploadedFile: File | null = null;
  
  pondInit(): void {
    console.log('FilePond has been initialized');
  }

  constructor(
    private fb: FormBuilder,
    private sanctionService: SanctionService,
    private route: ActivatedRoute,
    private router: Router,
    private messageService: MessageService,
    private confirmationService: ConfirmationService
  ) { }

  ngOnInit(): void {
    const sanctionId = this.route.snapshot.paramMap.get('id');
    if (sanctionId) {
      this.sanctionService.getSanctionRequestById(+sanctionId).subscribe({
        next: (data) => {
          this.selectedSanction = data;
          console.log("the selected sanction === ", this.selectedSanction);
          this.initForm();
        },
        error: (err) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Erreur',
            detail: "Échec du chargement de la sanction."
          });
        }
      });
    }
  }

  initForm(): void {
    this.sanctionForm = this.fb.group({
      description: [this.selectedSanction?.description || '', Validators.required],
      request_Date: [this.selectedSanction?.request_Date?.substring(0, 10) || '', Validators.required],
      type: [this.selectedSanction?.type || '', Validators.required],
      validationLevel: [this.selectedSanction?.validationLevel || '0/1'],
      validate: [this.selectedSanction?.validate || false],
      isCancelled: [this.selectedSanction?.isCancelled || false],
      // Include all the hidden fields that your backend expects
      faultId: [this.selectedSanction?.faultId || null],
      employeeId: [this.selectedSanction?.employeeId || null],
      requesterId: [this.selectedSanction?.requesterId || null],
      lastValidatorId: [this.selectedSanction?.lastValidatorId || null],
      attachments: [this.selectedSanction?.attachments || null]
    });
  }

  onFileAdded(event: any): void {
    this.uploadedFile = event.file?.file;
    console.log('File added:', this.uploadedFile);
  }

  onFileRemoved(event: any): void {
    this.uploadedFile = null;
    console.log('File removed');
  }

  confirmUpdate(event: Event): void {
    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: 'Êtes-vous sûr de vouloir modifier cette sanction ?',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.onSubmit();
      }
    });
  }

  onSubmit(): void {
    if (this.sanctionForm.invalid || !this.selectedSanction?.id) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Formulaire invalide',
        detail: 'Veuillez remplir tous les champs obligatoires.'
      });
      return;
    }

    // Prepare the updated sanction object
    const updatedSanction = {
      id: this.selectedSanction.id,
      ...this.sanctionForm.value,
      // Include the uploaded file if available
      file: this.uploadedFile
    };

    console.log('Submitting updated sanction:', updatedSanction);

    this.sanctionService.updateSanction(updatedSanction.id, updatedSanction).subscribe({
      next: (response) => {
        console.log('Update successful:', response);
        this.messageService.add({
          severity: 'success',
          summary: 'Succès',
          detail: 'Sanction mise à jour avec succès.'
        });
        setTimeout(() => this.router.navigate(['/dashboard/sanction-management']), 1500);
      },
      error: (error) => {
        console.error('Update failed:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: 'La mise à jour a échoué.'
        });
      }
    });
  }
}