import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, retry, tap } from 'rxjs/operators';

// Interfaces pour la sécurité des types (ajoutées/mises à jour)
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

interface QrCodeResponse {
  qrCodeData: string;
  sessionId?: string;
}

interface WhatsAppResponse {
  success: boolean;
  messageId?: string;
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class SanctionService {
  private url = 'https://localhost:7155/';
  private wtspUrl = 'http://localhost:3000/';

  constructor(private http: HttpClient) { }

  getFaults() {
    return this.http.get<any[]>(this.url + 'faults');
  }

  getSanctionRequests() {
    return this.http.get<any[]>(this.url + 'api/SanctionRequests');
  }

  getSanctionRequestsByBU(bu: string) {
    const buUrl = `${this.url}api/SanctionRequests/BU?bu=${encodeURIComponent(bu)}`;
    return this.http.get<any[]>(buUrl);
  }

  getSanctionRequestsBasedOnRole(role: string, bu?: string) {
    if (role === 'superadmin') {
      return this.getSanctionRequests();
    } else if (role === 'admin' && bu) {
      return this.getSanctionRequestsByBU(bu);
    } else {
      throw new Error('Unauthorized access');
    }
  }

  getSanctionRequestById(id: number | undefined) {
    return this.http.get<any>(this.url + 'api/SanctionRequests/' + id);
  }

  getMyRequests() {
    const userId = localStorage.getItem('userId');
    if (userId) {
      return this.http.get<any[]>(this.url + 'usersRequests?userId=' + userId);
    } else {
      return null;
    }
  }

  getReceivedRequests() {
    const userId = localStorage.getItem('userId');
    if (userId) {
      return this.http.get<any[]>(this.url + 'GetRecievedRequests?userId=' + userId);
    } else {
      return null;
    }
  }
  getSanctionsByEmployeeId(employeeId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.url}api/SanctionRequests/employee/${employeeId}`);
  }

  getPreparedRequests(): Observable<any[]> {
    return this.http.get<any[]>(this.url + 'GetPreparedRequests');
  }

  getPreparedRequestsByBU(bu: string): Observable<any[]> {
    const buUrl = `${this.url}GetPreparedRequests/BU?bu=${encodeURIComponent(bu)}`;
    return this.http.get<any[]>(buUrl);
  }

  getPreparedRequestsBasedOnRole(role: string, bu?: string) {
    if (role === 'superadmin') {
      return this.getPreparedRequests();
    } else if (role === 'admin' && bu) {
      return this.getPreparedRequestsByBU(bu);
    } else {
      throw new Error('Unauthorized access');
    }
  }
  addDecision(decision: any): Observable<any> {
    console.log("Decision Service ====", decision)
    const formData = new FormData();
    formData.append('SanctionId', decision.SanctionId);
    formData.append('EmployeeNewStatus', decision.EmployeeNewStatus); // <=== must match C# exactly
    formData.append('Decision_Date', decision.Decision_Date);
    formData.append('MeetingId', decision.MeetingId);
    // formData.append('send', 'true'); // or 'false'
    // if (file) {
    //   formData.append('file', file);
    // }

    return this.http.post(this.url + 'api/SanctionRequests/add-decision', decision);
  }
  updateMeeeting(meetingId: number, decisionId: number) {
    return this.http.put(this.url + `api/SanctionRequests/updateMeeting/${meetingId}/decision/${decisionId}`, {});
  }


  addSanctionRequest(sanction: any, files: File[], isNewFault: boolean) {
    const formData = new FormData();

    formData.append('Description', sanction.description);
    formData.append('Details', '');
    formData.append('Request_Date', sanction.date_demande);
    formData.append('EmployeeId', sanction.employeeId);
    formData.append('RequesterId', sanction.requesterId);
    formData.append('Type', sanction.type);

    if (isNewFault) {
      formData.append('FaultTitle', sanction.fault.title);
      formData.append('FaultTitleAr', sanction.fault.titleAr);
      formData.append('FaultIsValidated', 'true');
    } else {
      formData.append('FaultId', sanction.fault.id);
    }

    files.forEach((file: File) => {
      formData.append('attachments', file);
    });

    return this.http.post(`${this.url}api/SanctionRequests`, formData);
  }

  updateSanction(id: number, updatedSanction: any): Observable<any> {
    const formData = new FormData();
    console.log("id ========== ", id);
    // Append each property to the FormData
    formData.append('Id', id.toString());
    formData.append('Type', updatedSanction.type || '');
    formData.append('Description', updatedSanction.description || '');
    formData.append('Request_Date', updatedSanction.request_Date || '');
    formData.append('ValidationLevel', updatedSanction.validationLevel || '');
    formData.append('validate', updatedSanction.validate?.toString() || 'false');
    formData.append('isCancelled', updatedSanction.isCancelled?.toString() || 'false');

    // Handle optional fields
    if (updatedSanction.faultId) {
      formData.append('FaultId', updatedSanction.faultId.toString());
    }
    if (updatedSanction.employeeId) {
      formData.append('EmployeeId', updatedSanction.employeeId.toString());
    }
    if (updatedSanction.requesterId) {
      formData.append('RequesterId', updatedSanction.requesterId.toString());
    }
    if (updatedSanction.lastValidatorId) {
      formData.append('LastValidatorId', updatedSanction.lastValidatorId.toString());
    }

    // Handle file upload
    if (updatedSanction.file && updatedSanction.file instanceof File) {
      formData.append('File', updatedSanction.file);
    } else if (updatedSanction.attachments) {
      // If no new file but existing attachments
      formData.append('Attachments', updatedSanction.attachments);
    }

    console.log('FormData contents:');
    for (let [key, value] of (formData as any).entries()) {
      console.log(key, value);
    }


    return this.http.put(`${this.url}api/SanctionRequests/${id}`, formData);
  }


  deleteSanction(id: number) {
    return this.http.delete(`${this.url}api/SanctionRequests/${id}`);
  }


  respondRequest(body: any) {
    return this.http.post(this.url + 'RequestStatuses', body);
  }

  getCurrentSanctions(userId: string): Observable<any> {
    const apiUrl = `${this.url}GetCurrentSanctions?userId=${userId}`;
    return this.http.get(apiUrl)
      .pipe(
        catchError(this.handleError)
      );
  }
  refuseSanction(id: number, payload: { validate: boolean; isCancelled: boolean }) {
    return this.http.put(`${this.url}api/SanctionRequests/${id}/refuse`, payload);
  }
  validateSanction(id: number, payload: { validate: boolean; isCancelled: boolean; send: boolean }) {
    return this.http.put(`${this.url}api/SanctionRequests/${id}/validate`, payload);
  }

  validateEpSanction(payload: {
    sanctionId: number;
    validate: boolean;
    isCancelled: boolean;
    send: boolean;
    meetingDate: string;
  }) {
    console.log("SEEEEEEEEEEERVICE ");
    return this.http.put(`${this.url}api/SanctionRequests/${payload.sanctionId}/validate-ep`, payload);
  }

  // // Méthode addDecision existante de l'utilisateur
  // addDecision(decision: any, send: boolean, file?: File): Observable<any> {
  //   const formData = new FormData();
  //   console.log('decision', decision);
  //   formData.append('SanctionId', decision.SanctionId);
  //   formData.append('EmployeeNewStatus', decision.EmployeeNewStatus);
  //   formData.append('Decision_Date', new Date().toISOString());
  //   if (file)
  //     formData.append('file', file);
  //   formData.append('send', send.toString());
  //   const apiUrl = `${this.url}postDecision`;
  //   console.log('formData addDecision : ', formData);
  //   return this.http.post<any>(apiUrl, formData);
  // }

  refuseRequest(id: number): Observable<any> {
    const url = `${this.url}refuseRequest?id=${id}`;
    return this.http.put(url, {});
  }

  generateQrCode(): Observable<any> {
    return this.http.get(`${this.wtspUrl}generate-qr`);
  }

  sendViaWtsp(number: string, message: string, file: File): Observable<any> {
    const formData: FormData = new FormData();
    formData.append('number', number);
    formData.append('message', message);
    formData.append('file', file, file.name);

    return this.http.post(`${this.wtspUrl}send-message`, formData);
  }

  addValidationStatus(requestStatus: any): Observable<any> {
    return this.http.post('/api/RequestStatuses', requestStatus);
  }

  // // Méthode validateSanction manquante - AJOUTÉE
  // validateSanction(sanctionId: number, sendEmail: boolean, file: File): Observable<any> {
  //   // Utiliser addDecision pour valider une sanction sans décision EP
  //   const decision = {
  //     SanctionId: sanctionId,
  //     validate: true // ou un autre statut approprié
  //   };

  //   return this.addDecision(decision, sendEmail, file)
  //     .pipe(
  //       tap(response => console.log('Sanction validée:', response)),
  //       catchError(this.handleError)
  //     );
  // }

  // Méthode addMeeting améliorée (remplace l'ancienne version de l'utilisateur)
  addMeeting(meetingData: ValidationResult, file: File, sendEmail: boolean): Observable<MeetingValidationResult> {
    const url = `${this.url}postMeeting`; // Utilisation de l'URL de l'utilisateur

    // Validation côté client avant l'envoi
    if (!meetingData.SanctionId) {
      return throwError(() => new Error('ID de sanction requis'));
    }

    if (!meetingData.MeetingDate) {
      return throwError(() => new Error('Date de réunion requise'));
    }

    const meetingDate = new Date(meetingData.MeetingDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (meetingDate <= today) {
      return throwError(() => new Error('La date de réunion doit être dans le futur'));
    }

    const formData = new FormData();
    formData.append('SanctionId', meetingData.SanctionId.toString());
    formData.append('Meeting_Date', meetingData.MeetingDate.toISOString()); // Utilisation de Meeting_Date
    formData.append('send', sendEmail.toString()); // Utilisation de send
    formData.append('meetingType', 'ep'); // Spécifier le type de réunion

    if (file) {
      formData.append('file', file, file.name); // Utilisation de 'file' et 'file.name'
    }

    // Headers spécifiques pour les réunions EP (peut être adapté si non géré côté serveur)
    const headers = new HttpHeaders({
      'X-Meeting-Type': 'entretien-prealable',
      'X-Validation-Required': 'true'
    });

    return this.http.post<MeetingValidationResult>(url, formData, { headers })
      .pipe(
        retry(2),
        tap(response => {
          console.log('Réunion EP programmée:', response);
          if (response.success) {
            console.log(`Réunion créée avec l'ID: ${response.meetingId} pour le ${response.meetingDate}`);
          }
        }),
        catchError(this.handleMeetingError)
      );
  }
  sendDecisionByEmail(): Observable<any> {
    return this.http.post(this.url + 'api/SanctionRequests/sendEmail', {}); // Adjust URL and payload
  }

  getMeetings() {
    return this.http.get<any[]>(this.url + 'meetings');
  }

  getMeetingsByBU(bu: string) {
    const buUrl = `${this.url}meetings/BU?bu=${encodeURIComponent(bu)}`;
    return this.http.get<any[]>(buUrl);
  }

  getMeetingsBasedOnRole(role: string, bu?: string) {
    if (role === 'superadmin') {
      return this.getMeetings();
    } else if (role === 'admin' && bu) {
      return this.getMeetingsByBU(bu);
    } else {
      throw new Error('Unauthorized access');
    }
  }

  // Nouvelles méthodes pour la gestion des réunions (ajoutées)
  getMeetingDetails(meetingId: number): Observable<any> {
    const url = `${this.url}meetings/${meetingId}`;

    return this.http.get(url)
      .pipe(
        tap(response => console.log('Détails de la réunion:', response)),
        catchError(this.handleError)
      );
  }

  cancelMeeting(meetingId: number, reason?: string): Observable<any> {
    const url = `${this.url}meetings/${meetingId}/cancel`;

    const body = reason ? { reason } : {};

    return this.http.post(url, body)
      .pipe(
        tap(response => console.log('Réunion annulée:', response)),
        catchError(this.handleError)
      );
  }

  rescheduleMeeting(meetingId: number, newDate: Date): Observable<any> {
    const url = `${this.url}meetings/${meetingId}/reschedule`;

    const body = {
      newDate: newDate.toISOString(),
      meetingType: 'ep'
    };

    return this.http.post(url, body)
      .pipe(
        tap(response => console.log('Réunion reprogrammée:', response)),
        catchError(this.handleError)
      );
  }

  getSanctionMeetings(sanctionId: number): Observable<any[]> {
    const url = `${this.url}sanctions/${sanctionId}/meetings`;

    return this.http.get<any[]>(url)
      .pipe(
        tap(response => console.log('Réunions de la sanction:', response)),
        catchError(this.handleError)
      );
  }

  validateMeetingDate(date: Date, duration: number = 60): Observable<{ available: boolean; conflicts?: any[] }> {
    const url = `${this.url}meetings/validate-date`;

    const body = {
      date: date.toISOString(),
      duration: duration
    };

    return this.http.post<{ available: boolean; conflicts?: any[] }>(url, body)
      .pipe(
        tap(response => console.log('Validation de date:', response)),
        catchError(this.handleError)
      );
  }

  getAvailableSlots(startDate: Date, endDate: Date): Observable<Date[]> {
    const url = `${this.url}meetings/available-slots`;

    const params = {
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString()
    };

    return this.http.get<Date[]>(url, { params })
      .pipe(
        tap(response => console.log('Créneaux disponibles:', response)),
        catchError(this.handleError)
      );
  }

  // Gestion d'erreur spécifique pour les réunions (ajoutée)
  private handleMeetingError = (error: HttpErrorResponse): Observable<never> => {
    let errorMessage = 'Une erreur est survenue lors de la programmation de la réunion';

    if (error.error instanceof ErrorEvent) {
      errorMessage = `Erreur client: ${error.error.message}`;
    } else {
      switch (error.status) {
        case 400:
          errorMessage = error.error?.message || 'Données de réunion invalides';
          break;
        case 409:
          errorMessage = 'Conflit de planning - créneau non disponible';
          break;
        case 422:
          errorMessage = 'Date de réunion invalide ou dans le passé';
          break;
        case 500:
          errorMessage = 'Erreur serveur lors de la programmation de la réunion';
          break;
        default:
          errorMessage = `Erreur ${error.status}: ${error.error?.message || 'Erreur inconnue'}`;
      }
    }

    console.error('Erreur de programmation de réunion:', error);
    return throwError(() => new Error(errorMessage));
  };

  // Gestion d'erreur générale (mise à jour pour inclure les cas 401, 403, 404)
  private handleError = (error: HttpErrorResponse): Observable<never> => {
    let errorMessage = 'Une erreur est survenue';

    if (error.error instanceof ErrorEvent) {
      errorMessage = `Erreur: ${error.error.message}`;
    } else {
      switch (error.status) {
        case 400:
          errorMessage = 'Requête invalide';
          break;
        case 401:
          errorMessage = 'Non autorisé';
          break;
        case 403:
          errorMessage = 'Accès interdit';
          break;
        case 404:
          errorMessage = 'Ressource non trouvée';
          break;
        case 500:
          errorMessage = 'Erreur serveur interne';
          break;
        default:
          errorMessage = `Erreur ${error.status}: ${error.message}`;
      }
    }

    console.error('Erreur API:', error);
    return throwError(() => new Error(errorMessage));
  };
}

