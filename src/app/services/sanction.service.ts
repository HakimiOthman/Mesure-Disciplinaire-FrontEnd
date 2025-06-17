import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SanctionService {
  private url = 'https://localhost:7155/';
  private wtspUrl = 'http://localhost:3000/'

  // private mediaUploadUrl = 'https://graph.facebook.com/v19.0/363860123475290/media';
  // private messageSendUrl = 'https://graph.facebook.com/v19.0/363860123475290/messages';  
  // private token = 'EAAOVHQERMMABOZBDPqNt63h5rudnAx4V411iYwca71NEE6B0sgY2BqscIyAKmLmzPlT819SSoU69WsIGwuutHhgRGlEiEYuZAgh8yIvQ5eAUmDyrOkZBoYT3xDsPNRxUetohNY7IVd6efEKh2jaCJ3zaS4GszIZCvHVeomEUNusBDcJ4MsjUA6JbdoLUKqTjf0zA8uNh558LeONgjZAUQW3WhpRoZD'; // long lived token 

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

  addSanctionRequest(sanction: any, files: File[], isNewFault: boolean) {
    const formData = new FormData();

    formData.append('Description', sanction.description);
    formData.append('Details', '');
    formData.append('Request_Date', sanction.date_demande);
    formData.append('EmployeeId', sanction.employeeId);
    formData.append('RequesterId', sanction.requesterId);
    formData.append('Type',sanction.type);

    // Optional: handle fault binding manually if needed
    if (isNewFault) {
      formData.append('FaultTitle', sanction.fault.title);
      formData.append('FaultTitleAr', sanction.fault.titleAr);
      formData.append('FaultIsValidated', 'true');
    } else {
      formData.append('FaultId', sanction.fault.id);
    }

    files.forEach((file: File) => {
      formData.append('attachments', file); // same name as parameter in backend
    });

    return this.http.post(`${this.url}api/SanctionRequests`, formData);
  }
  updateSanction(id: number, sanctionData: any, files: File[]) {
    const formData = new FormData();

    for (let key in sanctionData) {
      if (sanctionData[key] !== undefined && sanctionData[key] !== null) {
        formData.append(key, sanctionData[key]);
      }
    }

    files.forEach(file => {
      formData.append('files', file);
    });

    return this.http.put(`/api/sanctionrequests/${id}`, formData);
  }




  deleteSanction(id: number) {
    return this.http.delete(`${this.url}api/SanctionRequests/${id}`);
  }


  respondRequest(body: any) {
    return this.http.post(this.url + 'RequestStatuses', body);
  }


  private handleError(error: HttpErrorResponse) {
    console.error('Error:', error);
    return throwError('An error occurred; please try again later.');
  }

  getCurrentSanctions(userId: string): Observable<any> {
    const apiUrl = `${this.url}GetCurrentSanctions?userId=${userId}`;
    return this.http.get(apiUrl)
      .pipe(
        catchError(this.handleError)
      );
  }


  // in case of validation request we need to add the decision
  addDecision(decision: any, send: boolean, file?: File): Observable<any> {
    const formData = new FormData();
    console.log('decision', decision);
    formData.append('SanctionId', decision.SanctionId);
    formData.append('EmployeeNewStatus', decision.EmployeeNewStatus);
    formData.append('Decision_Date', new Date().toISOString());
    if (file)
      formData.append('file', file);
    formData.append('send', send.toString());
    const apiUrl = `${this.url}postDecision`;
    console.log('formData', formData);
    debugger;
    return this.http.post(apiUrl, formData)
  }

  // in the opposite case we need to add the refusal by changing request vaidate status to false 
  refuseRequest(id: number): Observable<any> {
    const url = `${this.url}refuseRequest?id=${id}`;
    return this.http.put(url, {});
  }

  //send message via whatsappweb.js : 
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


  // ===>  Whatsap tests: ( this is using whatsapp cloud api ) 
  // wtspTest(to : string){
  //   const headers = new HttpHeaders({
  //     'Authorization': `Bearer ${this.token}`,
  //     'Content-Type': 'application/json'
  //   });

  //   const body = {
  //     messaging_product: 'whatsapp',
  //     to: to,
  //     type: 'template',
  //     template: {
  //       name: 'hello_world',
  //       language: {
  //         code: 'en_US'
  //       }
  //     }
  //   };

  //   return this.http.post(this.messageSendUrl, body, { headers: headers });

  // }

  // uploadMedia(file?: File): Observable<any> {
  //   const headers = new HttpHeaders({
  //     'Authorization': `Bearer ${this.token}`
  //   });

  //   const formData = new FormData();
  //   if (file !== undefined && file !== null)
  //     formData.append('file', file);

  //   formData.append('messaging_product', 'whatsapp');

  //   return this.http.post(this.mediaUploadUrl, formData, { headers: headers })
  //     .pipe(
  //       catchError(this.handleError)
  //     );
  // }

  // sendMessageWithMedia(to: string, mediaId: string): Observable<any> {
  //   const headers = new HttpHeaders({
  //     'Authorization': `Bearer ${this.token}`,
  //     'Content-Type': 'application/json'
  //   });

  //   const body = {
  //     messaging_product: 'whatsapp',
  //     to: to,
  //     type: 'document',
  //     document: {
  //       id: mediaId
  //     }
  //   };

  //   return this.http.post(this.messageSendUrl, body, { headers: headers })
  //     .pipe(
  //       catchError(this.handleError)
  //     );
  // }

  addMeeting(meeting: any, file?: File, send: boolean = false): Observable<any> {

    const formData: FormData = new FormData();
    formData.append('SanctionId', meeting.SanctionId.toString());
    formData.append('Meeting_Date', meeting.MeetingDate.toISOString());
    if (file) {
      formData.append('file', file, file.name);
    }
    formData.append('send', send.toString());

    const apiUrl = `${this.url}postMeeting`;
    return this.http.post<any>(apiUrl, formData);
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



}
