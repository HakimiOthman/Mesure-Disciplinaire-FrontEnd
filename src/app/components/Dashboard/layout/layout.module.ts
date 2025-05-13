import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LayoutComponent } from './layout.component';
import { IndexComponent } from '../index/index.component';
import { RouterModule } from '@angular/router';
import { HeaderComponent } from '../header/header.component';
import { SideBarComponent } from '../side-bar/side-bar.component';
import { UsermanagementIIComponent } from '../../user/usermanagement-ii/usermanagement-ii.component';
import { AddUserComponent } from '../../user/add-user/add-user.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms'; 
import { UpdateDeleteUserComponent } from '../../user/update-delete-user/update-delete-user.component';
import { DetailsUserComponent } from '../../user/details-user/details-user.component';
import { NgxFileDropModule } from 'ngx-file-drop';
import { TableModule } from 'primeng/table';
import { InputTextModule } from 'primeng/inputtext';
import { MultiSelectModule} from 'primeng/multiselect';
import { DropdownModule } from 'primeng/dropdown';
import { TagModule } from 'primeng/tag';
import { SliderModule } from 'primeng/slider'; 
import { ButtonModule } from 'primeng/button';
import { ProgressBarModule } from 'primeng/progressbar';
import { FileUploadModule } from 'primeng/fileupload';
import { ConfirmationAlertComponent } from '../alerts/confirmation-alert/confirmation-alert.component';
import { DialogModule } from 'primeng/dialog';
import { FilePondModule } from "ngx-filepond";
import { BadgeModule } from 'primeng/badge';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmPopupModule } from 'primeng/confirmpopup';
import { CalendarModule } from 'primeng/calendar';
import { OverlayModule } from 'primeng/overlay';
import { DateFnsModule } from 'ngx-date-fns';
import { EmployeemanagementComponent } from '../../employee/employeemanagement/employeemanagement.component';
import { DetailsEmployeeComponent } from '../../employee/details-employee/details-employee.component';
import { AddEmployeeComponent } from '../../employee/add-employee/add-employee.component';
import { registerPlugin } from 'ngx-filepond';
import  * as FilePondPluginFileValidateType from 'filepond-plugin-file-validate-type';
import  * as FilepondPluginImageEdit from 'filepond-plugin-image-edit';
import  * as FilepondPluginImagePreview from 'filepond-plugin-image-preview';
import * as FilePondPluginImageExifOrientation from 'filepond-plugin-image-exif-orientation';
import *  as FilePondPluginImageCrop from 'filepond-plugin-image-crop';
import * as FilePondPluginImageResize from 'filepond-plugin-image-resize';
import * as FilePondPluginImageTransform from 'filepond-plugin-image-transform';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { UpdateEmployeeComponent } from '../../employee/update-employee/update-employee.component';
import * as FilePondPluginFilePoster from 'filepond-plugin-file-poster';
import { SanctionManagemenetComponent } from '../../sanction/sanction-managemenet/sanction-managemenet.component';
import { AddSanctionRequestComponent } from '../../sanction/add-sanction-request/add-sanction-request.component';
import { OverlayPanelModule } from 'primeng/overlaypanel';
import {PanelModule} from 'primeng/panel';
import { DetailsSanctionComponent } from '../../sanction/details-sanction/details-sanction.component';
import { CarouselModule } from 'primeng/carousel';
import { NgxExtendedPdfViewerModule } from 'ngx-extended-pdf-viewer'
import { MessagesModule } from 'primeng/messages';
import { SidebarModule } from 'primeng/sidebar';
import { MyRequestsComponent } from '../../sanction/my-requests/my-requests.component';
import { RecievedRequestsComponent } from '../../sanction/recieved-requests/recieved-requests.component';
import { TabViewModule } from 'primeng/tabview';
import { DecisionStepComponent } from '../../sanction/decision-step/decision-step.component';
import { HrSanctionComponent } from '../../sanction/hr-sanction/hr-sanction.component';
import { TimelineModule } from 'primeng/timeline';
import { StepsModule } from 'primeng/steps';
import { HrSanctionDetailsComponent } from '../../sanction/hr-sanction-details/hr-sanction-details.component';
import { EmployeeNewStatusComponent } from '../../sanction/employee-new-status/employee-new-status.component';
import { DividerModule } from 'primeng/divider';
import { SanctionPdfGeneratorComponent } from '../../sanction/sanction-pdf-generator/sanction-pdf-generator.component';
import { MeetingManagementComponent } from '../../Meeting/meeting-management/meeting-management.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { CalendarModule as AngularCalendarModule, DateAdapter } from 'angular-calendar';
import { adapterFactory } from 'angular-calendar/date-adapters/date-fns';
import { FlatpickrModule } from 'angularx-flatpickr';
import { MeetingReportComponent } from '../../Meeting/meeting-report/meeting-report.component';
import { EmployeeNewStatusComponent as EmployeeNewStatusMeeting } from '../../Meeting/employee-new-status/employee-new-status.component';
import { DecisionStepComponent as DecisionStepMeeting } from '../../Meeting/decision-step/decision-step.component';
import { SanctionReportPdfGeneratorComponent } from '../../Meeting/sanction-report-pdf-generator/sanction-report-pdf-generator.component';
import { NgApexchartsModule } from 'ng-apexcharts'; 


registerPlugin( FilePondPluginFileValidateType,
                FilepondPluginImageEdit,
                FilepondPluginImagePreview,
                FilePondPluginImageExifOrientation,
                FilePondPluginImageCrop,
                FilePondPluginImageResize,
                FilePondPluginImageTransform,
                FilePondPluginFilePoster
);

@NgModule({
  declarations: [
    LayoutComponent, 
    IndexComponent, 
    HeaderComponent,
    SideBarComponent,
    UsermanagementIIComponent,
    AddUserComponent,
    UpdateDeleteUserComponent,
    DetailsUserComponent,
    ConfirmationAlertComponent,
    EmployeemanagementComponent,
    DetailsEmployeeComponent,
    AddEmployeeComponent,
    UpdateEmployeeComponent,
    SanctionManagemenetComponent,
    AddSanctionRequestComponent,
    DetailsSanctionComponent,  
    MyRequestsComponent,
    RecievedRequestsComponent,
    DecisionStepComponent,
    HrSanctionComponent,
    HrSanctionDetailsComponent,
    EmployeeNewStatusComponent,
    SanctionPdfGeneratorComponent,
    MeetingManagementComponent,
    MeetingReportComponent,
    EmployeeNewStatusMeeting,
    DecisionStepMeeting,
    SanctionReportPdfGeneratorComponent,
  ],
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    NgxFileDropModule,
    TableModule,
    InputTextModule,
    FormsModule,
    MultiSelectModule,
    DropdownModule,
    TagModule,
    SliderModule,
    ButtonModule,
    ProgressBarModule,
    FileUploadModule,
    DialogModule,
    FilePondModule,
    BadgeModule,
    ProgressSpinnerModule,
    ToastModule,
    ConfirmDialogModule,
    ConfirmPopupModule,
    OverlayModule,
    DateFnsModule,
    AutoCompleteModule,
    OverlayPanelModule,
    PanelModule,
    CarouselModule,
    NgxExtendedPdfViewerModule,
    MessagesModule,
    SidebarModule,
    TabViewModule,
    TimelineModule,
    StepsModule,
    DividerModule,
    CalendarModule,
    NgApexchartsModule, 
    // integration of angular 15.0+ calendar
    BrowserAnimationsModule,
    AngularCalendarModule.forRoot({
      provide: DateAdapter,
      useFactory: adapterFactory,
    }),
    FlatpickrModule.forRoot(),
  
  ]
})
export class LayoutModule { }
