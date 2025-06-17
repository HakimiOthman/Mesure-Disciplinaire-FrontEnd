import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { EmployeeService } from 'src/app/services/employee.service';
import { FilePondFile } from 'filepond';
import { SanctionService } from 'src/app/services/sanction.service';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { FilePondOptions, FilePondInitialFile } from 'filepond';
import { FilePondComponent } from 'ngx-filepond';
import { generatePassword } from 'src/app/helpers/functions';
import { AddUser } from 'src/app/models/add-user';
import { Employee } from 'src/app/models/employee';
import { UserService } from 'src/app/services/user.service';

@Component({
  selector: 'app-update-sanction',
  templateUrl: './update-sanction.component.html',
  styleUrls: ['./update-sanction.component.css'],
  providers: [ConfirmationService, MessageService]

})
export class UpdateSanctionComponent implements OnInit {
  files: FilePondInitialFile[] = [];
  sanctionForm!: FormGroup;
  sanctionId!: number;
  selectedSanction: any;

  pondOptions = {
    labelIdle: 'Glissez et déposez un fichier ou <span class="filepond--label-action"> Parcourir </span>',
    acceptedFileTypes: ['application/pdf', 'image/*'],
    allowMultiple: false,
    server: {
      url: 'https://your-api-endpoint',
      process: '/upload',
      revert: '/revert',
    },
  };


  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private sanctionService: SanctionService,
    private employeeService: EmployeeService,
    private router: Router,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) { }

  ngOnInit(): void {
    this.sanctionId = Number(this.route.snapshot.paramMap.get('id'));

    this.sanctionForm = this.fb.group({
      type: ['', Validators.required],
      date: ['', Validators.required],
      description: ['', Validators.required],
      decision: ['', Validators.required],
      status: ['', Validators.required],
      fileUrl: [''] // optional
    });

    this.loadSanction();
  }

  loadSanction() {
    this.sanctionService.getSanctionRequestById(this.sanctionId).subscribe({
      next: (data) => {
        console.log('Sanction data loaded:', data);  // <-- Add this line to check data
        this.selectedSanction = data;
        this.sanctionForm.patchValue({
          type: data.type,
          date: data.request_Date ?.toString().slice(0, 10),
          description: data.description,
          decision: data.decision,
          status: data.status,
          fileUrl: data.fileUrl || '',
          employeeId: data.employee?.id || data.employee || '',
          requesterId: data.requester?.id || data.requester || '',
        });
      },
      error: (err) => {
        console.error('Error loading sanction:', err);
      }
    });
  }





  nativeFiles: File[] = [];

  onFileAdded(event: any) {
    this.nativeFiles.push(event.file.file); // event.file is FilePondFile, event.file.file is native File
  }

  onFileRemoved(event: any) {
    const removedFile = event.file.file;
    this.nativeFiles = this.nativeFiles.filter(f => f !== removedFile);
  }




  onSubmit() {
    if (this.sanctionForm.invalid) {
      this.messageService.add({
        severity: 'error',
        summary: 'Erreur',
        detail: 'Veuillez remplir tous les champs requis.'
      });
      return;
    }

    const updatedSanction = {
      ...this.selectedSanction,
      ...this.sanctionForm.value
    };

    // Use the native files you tracked on add/remove
    const nativeFiles: File[] = this.nativeFiles;

    this.sanctionService.updateSanction(this.sanctionId, updatedSanction, nativeFiles).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Succès',
          detail: 'Sanction mise à jour avec succès.'
        });
        this.router.navigate(['/dashboard/sanctions/list']);
      },
      error: (err) => {
        console.error('Update error:', err);
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: 'Échec de la mise à jour de la sanction.'
        });
      }
    });
  }

  confirmUpdate(event: Event) {
    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: 'Êtes-vous sûr de vouloir enregistrer les modifications ?',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.onSubmit();
      },
      reject: () => {
        // Optionally handle rejection here (do nothing or show a message)
      }
    });
  }


  pondInit() {
    console.log('FilePond initialized');
  }
}
