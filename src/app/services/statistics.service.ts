import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class StatisticsService {
  baseUrl = 'https://localhost:7155/api/Statistics';
  constructor(private http: HttpClient) { }

  getStatistics(): Observable<any> {
    return this.http.get<any>(this.baseUrl);
  }

  getDailyRequests(date1: Date, date2: Date): Observable<any> {
    const formattedDate1 = date1.toISOString();
    const formattedDate2 = date2.toISOString();
    const url = `${this.baseUrl}/dailyRequestsPerPeriode?date1=${encodeURIComponent(formattedDate1)}&date2=${encodeURIComponent(formattedDate2)}`;
    return this.http.get<any>(url);
  }

  getDailyRequestsByBU(date1: Date, date2: Date, bus: string[]): Observable<any> {
    const formattedDate1 = date1.toISOString();
    const formattedDate2 = date2.toISOString();
    let params = new HttpParams()
      .set('date1', formattedDate1)
      .set('date2', formattedDate2);

    bus.forEach(b => params = params.append('bus', b));

    const url = `${this.baseUrl}/dailyRequestsPerPeriodePerBUs`;
    return this.http.get<any>(url, { params });
  }

  getTotalRequestByStatuses(): Observable<any> {
    const url = `${this.baseUrl}/getTotalRequestByStatuses`;
    return this.http.get<any>(url);
  }

  getMonthlyDecisionCountsByStatus(year: number): Observable<any> {
    const url = `${this.baseUrl}/getMonthlyDecisionCountsByStatus?year=${year}`;
    return this.http.get<any>(url);
  }
  
  formatDate(date: Date) {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are zero-based
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');

    return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
  }
  
}
