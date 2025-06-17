import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { ReactiveFormsModule } from '@angular/forms';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { LoginComponent } from './components/Auth/login/login.component';
import { HttpClientModule } from '@angular/common/http';
import { RegisterComponent } from './components/Auth/register/register.component';
import { LayoutModule } from './components/Dashboard/layout/layout.module';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { NotFoundComponent } from './components/Dashboard/errors/not-found/not-found.component';
import { AccessDeniedComponent } from './components/Dashboard/errors/access-denied/access-denied.component';
import { MessagesModule } from 'primeng/messages';
import { ToastModule } from 'primeng/toast';
import { ButtonModule } from 'primeng/button';
import { ProgressBarModule } from 'primeng/progressbar';
import { UpdateSanctionComponent } from './components/sanction/update-sanction/update-sanction.component';
import { ConfirmPopupModule } from 'primeng/confirmpopup';
import { FilePondModule } from 'ngx-filepond';

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    RegisterComponent,
    NotFoundComponent,
    AccessDeniedComponent,
    UpdateSanctionComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    ReactiveFormsModule,
    HttpClientModule,
    LayoutModule,
    BrowserAnimationsModule,
    MessagesModule,
    ToastModule,
    ConfirmPopupModule,
    ButtonModule,
    ProgressBarModule,
    FilePondModule,

  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
