import { Component } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { FilePondInitialFile, FilePondOptions } from 'filepond';
import { Employee } from 'src/app/models/employee';
import { EmployeeService } from 'src/app/services/employee.service';
import { UserService } from 'src/app/services/user.service';
import { SanctionService } from 'src/app/services/sanction.service';
import { Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';

@Component({
  selector: 'app-add-sanction-request',
  templateUrl: './add-sanction-request.component.html',
  styleUrls: ['./add-sanction-request.component.css'],
  providers: [MessageService, ConfirmationService]
})
export class AddSanctionRequestComponent {
  selectedEmployee?: Employee ;
  selectedFault?: any ;
  filtredEmployees: Employee[] = [];
  filtredFaults: any[] = [];
  employees: Employee[] = [] ;
  faults?:any[]; 
  isNewFault:boolean= false;
  pondFiles: File[] = [];

  pondOptions: FilePondOptions = {
    allowMultiple: true,
    labelIdle: "Importer des pieces jointes...",
    credits: false,
    allowImagePreview: true,
    allowImageEdit: true,
    allowImageCrop: true,
    allowImageTransform: true,
    allowImageResize: true,
    allowPaste: true,
  };
  addSanctionForm = new FormGroup({
    employee: new FormControl('', Validators.required),
    faultTitle: new FormControl('', Validators.required),
    faultTitleAr: new FormControl('', /*[this.customValidator()]*/),
    sanctionDate: new FormControl('', Validators.required),
    sanctionDescription: new FormControl('', Validators.required),
  });

  constructor(private userService : UserService, private sanctionService:SanctionService , private employeeService : EmployeeService,
     private router : Router, private confirmationService: ConfirmationService, private messageService: MessageService ) { }

  async ngOnInit() {
    await this.employeeService.getEmployees().subscribe((employees: Employee[]) => {
     this.employees = employees
   });
   await this.sanctionService.getFaults().subscribe((faults: any[]) => {
      this.faults = faults;
    });
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    this.addSanctionForm.get('sanctionDate')?.setValue(`${year}-${month}-${day}`);
 }

 confirm(event: Event) {
  this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: 'Êtes-vous sûr de vouloir continuer?',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        if(this.addSanctionForm.invalid)
          this.messageService.add({severity:'error', summary:'Erreur', detail:'Veuillez remplir tous les champs obligatoires'});
        else  {
          this.addSanction();
        }
      }
    });
  }

  pondHandleAddFile(event: any) {
    this.pondFiles.push(event.file.file);
    console.log(this.pondFiles)
  }
  
  // Autocomplete for employees
  filterEmployee(event:any){
    let filtered: any[] = [];
        let query = event.query;

        for (let i = 0; i < this.employees.length; i++) {
            let employee = this.employees[i];
            if (employee.last_Name.toLowerCase().indexOf(query.toLowerCase()) == 0
                || employee.first_Name.toLowerCase().indexOf(query.toLowerCase()) == 0
                || employee.id.toLowerCase().indexOf(query.toLowerCase()) == 0
            ) {
                filtered.push(employee);
            }
        }
        this.filtredEmployees = filtered;
  }

  filterFaults(event:any){
    let filtered: any[] = [];
        let query = event.query;
        if(this.faults){
          for (let i = 0; i < this.faults.length; i++) {
              let fault = this.faults[i];
              if (fault.title.toLowerCase().indexOf(query.toLowerCase()) == 0 ) {
                  filtered.push(fault);
              }
          }
          this.filtredFaults = filtered;
        }
  }


  onBlur() {
    if(typeof this.selectedFault === 'string')
      this.isNewFault = true;
    else
      this.isNewFault=false; 
    if(this.selectedFault=='')
      this.isNewFault=false; 
  }
  onFocus(){
    this.isNewFault=false;
  }
  addSanction(){
    var fault ;
    if( this.isNewFault ){
      fault = {
        title : this.addSanctionForm.value.faultTitle ,
        titleAr : this.addSanctionForm.value.faultTitleAr,
        isValidated : true
      }
    } else {
      fault = this.selectedFault;
      console.log(fault)
    }
    var sanction = { 
      description: this.addSanctionForm.value.sanctionDescription,
      date_demande: this.addSanctionForm.value.sanctionDate,
      fault: fault,
      employeeId: this.selectedEmployee?.id,
      requesterId: localStorage.getItem('userId')
    }
    console.log('sanction ',sanction)
    console.log('files ',this.pondFiles)
    this.sanctionService.addSanctionRequest(sanction, this.pondFiles, this.isNewFault ).subscribe(
      (response) => {
        console.log(response)
        this.messageService.add({severity:'success', summary:'Succès', detail:'Demande de sanction ajoutée avec succès'});
        this.router.navigate(['/dashboard/sanction-management']);
      },
      (error) => {
        console.error(error)
      });

    
  }

  // validator for Fault Type, so if isNewFault I will make it a required field else it will be optional

    customValidator(): ValidatorFn {
      return (control: AbstractControl): ValidationErrors | null => {
        if (this.isNewFault && control.value === '') {
          return { required: true };
        }
        return null;
      };
    }
}