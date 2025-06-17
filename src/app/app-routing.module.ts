import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './components/Auth/login/login.component';
import { IndexComponent } from './components/Dashboard/index/index.component';
import { RegisterComponent } from './components/Auth/register/register.component';
import { LayoutComponent } from './components/Dashboard/layout/layout.component';
import { UsermanagementIIComponent } from './components/user/usermanagement-ii/usermanagement-ii.component';
import { AddUserComponent } from './components/user/add-user/add-user.component';
import { UpdateDeleteUserComponent } from './components/user/update-delete-user/update-delete-user.component';
import { AuthGuardGuard } from './guards/auth-guard.guard';
import { NotFoundComponent } from './components/Dashboard/errors/not-found/not-found.component';
import { AdminGuard } from './guards/admin.guard';
import { AccessDeniedComponent } from './components/Dashboard/errors/access-denied/access-denied.component';
import { AuthLoginGuard } from './guards/auth-login.guard';
import { EmployeemanagementComponent } from './components/employee/employeemanagement/employeemanagement.component';
import { AddEmployeeComponent } from './components/employee/add-employee/add-employee.component';
import { UpdateEmployeeComponent } from './components/employee/update-employee/update-employee.component';
import { SanctionManagemenetComponent } from './components/sanction/sanction-managemenet/sanction-managemenet.component';
import { AddSanctionRequestComponent } from './components/sanction/add-sanction-request/add-sanction-request.component';
import { DetailsSanctionComponent } from './components/sanction/details-sanction/details-sanction.component';
import { MyRequestsComponent } from './components/sanction/my-requests/my-requests.component';
import { RecievedRequestsComponent } from './components/sanction/recieved-requests/recieved-requests.component';
import { DecisionStepComponent } from './components/sanction/decision-step/decision-step.component';
import { HrSanctionComponent } from './components/sanction/hr-sanction/hr-sanction.component';
import { SuperAdminGuard } from './guards/super-admin.guard';
import { ChiefGuard } from './guards/chief.guard';
import { RoleGuard } from './guards/role.guard';
import { HrSanctionDetailsComponent } from './components/sanction/hr-sanction-details/hr-sanction-details.component';
import { EmployeeNewStatusComponent } from './components/sanction/employee-new-status/employee-new-status.component';
import { SanctionPdfGeneratorComponent } from './components/sanction/sanction-pdf-generator/sanction-pdf-generator.component';
import { MeetingManagementComponent } from './components/Meeting/meeting-management/meeting-management.component';
import { MeetingReportComponent } from './components/Meeting/meeting-report/meeting-report.component';
import { EmployeeNewStatusComponent as EmployeeNewStatusMeeting } from './components/Meeting/employee-new-status/employee-new-status.component';
import { DecisionStepComponent as DecisionStepMeeting } from './components/Meeting/decision-step/decision-step.component';
import { UpdateSanctionComponent } from './components/sanction/update-sanction/update-sanction.component';

const routes: Routes = [
  {
    path: 'pdf',
    component: SanctionPdfGeneratorComponent
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'unauthorized',
    component: AccessDeniedComponent
  }
  ,
  {
    path: 'login',
    component: LoginComponent,
    canActivate: [AuthLoginGuard]
  },
  {
    path: 'register',
    component: RegisterComponent
  },
  {
    path: 'dashboard',
    component: LayoutComponent,
    canActivate: [AuthGuardGuard],
    children: [
      {
        path: '',
        component: IndexComponent
      },
      {
        path: 'user-management',
        component: UsermanagementIIComponent,
        // canActivate: [RoleGuard],
        data: { expectedRoles: ['admin', 'superadmin'] }
      },
      {
        path: 'add-user',
        component: AddUserComponent,
        // canActivate: [RoleGuard],
        data: {
          expectedRoles: ['admin', 'superadmin']

        }
      },
      {
        path: 'update-user/:id',
        component: UpdateDeleteUserComponent,
        canActivate: [RoleGuard],
        data: { expectedRoles: ['admin', 'superadmin'] }
      },
      {
        path: 'employee-management',
        component: EmployeemanagementComponent,
        canActivate: [RoleGuard],
        data: { expectedRoles: ['admin', 'superadmin'] }
      },
      {
        path: 'add-employee',
        component: AddEmployeeComponent,
        canActivate: [RoleGuard],
        data: { expectedRoles: ['admin', 'superadmin'] }
      },
      {
        path: 'update-employee/:id',
        component: UpdateEmployeeComponent,
        canActivate: [RoleGuard],
        data: { expectedRoles: ['admin', 'superadmin'] }
      },
      {
        path: 'sanction-management',
        component: SanctionManagemenetComponent,
        canActivate: [RoleGuard],
        data: { expectedRoles: ['admin', 'superadmin'] }
      },
      {
        path: 'add-sanction-request',
        component: AddSanctionRequestComponent,
        canActivate: [RoleGuard],
        data: { expectedRoles: ['admin', 'chief', 'superadmin'] }
      },
      {
        path: 'details-sanction/:id',
        component: DetailsSanctionComponent,
        canActivate: [RoleGuard],
        data: { expectedRoles: ['admin', 'superadmin', 'chief'] }
      },
      {
        path: 'myrequests',
        component: MyRequestsComponent,
        canActivate: [RoleGuard],
        data: { expectedRoles: ['admin', 'chief'] }
      },
      {
        path: 'recieved-requests',
        component: RecievedRequestsComponent,
        canActivate: [RoleGuard],
        data: { expectedRoles: ['admin', 'superadmin', 'chief'] },
        children: [
          {
            path: 'request',
            component: HrSanctionDetailsComponent
          },
          {
            path: 'employee-status',
            component: EmployeeNewStatusComponent
          },
          {
            path: 'decision-step',
            component: DecisionStepComponent
          }

        ]
      },
      {
        path: 'employee-status/:id',
        component: EmployeeNewStatusComponent
      },
      {
        path: 'decision-step/:userId/:decision',
        component: DecisionStepComponent,
        canActivate: [SuperAdminGuard]
      },
      {
        path: 'hr-sanction',
        component: HrSanctionComponent,
        canActivate: [SuperAdminGuard]
      },
      {
        path: 'update-sanction/:id',
        component: UpdateSanctionComponent,
        canActivate: [RoleGuard],
        data: { expectedRoles: ['admin', 'superadmin'] }
      },
      {
        path: 'meeting-management',
        component: MeetingManagementComponent,
        canActivate: [RoleGuard],
        data: { expectedRoles: ['admin', 'superadmin'] },
        children: [
          {
            path: 'meeting-report',
            component: MeetingReportComponent
          },
          {
            path: 'employee-status',
            component: EmployeeNewStatusMeeting
          },
          {
            path: 'decision-step',
            component: DecisionStepMeeting,
          }
        ]
      },
      {
        path: 'meeting-report',
        component: MeetingReportComponent
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'not-found'
  },
  {
    path: 'not-found',
    component: NotFoundComponent
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
