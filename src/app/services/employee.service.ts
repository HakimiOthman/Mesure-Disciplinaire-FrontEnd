import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Employee } from '../models/employee';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {
  private url = 'https://localhost:7155/api/'

  constructor(private http: HttpClient) { }

  getEmployees(): Observable<Employee[]> {
    return this.http.get<Employee[]>(this.url + 'Employee');
  }
  getEmployeesByBU(bu: string): Observable<Employee[]> {
    const buUrl = `${this.url}Employee/BU?bu=${encodeURIComponent(bu)}`;
    return this.http.get<Employee[]>(buUrl)
  }
  getEmployeesBasedOnRole(role: string, bu?: string): Observable<Employee[]> {
    if (role === 'superadmin') {
      return this.getEmployees();
    } else if (role === 'admin' && bu) {
      return this.getEmployeesByBU(bu);
    } else {
      throw new Error('Unauthorized access');
    }
  }
  deleteEmployee(id: string) {
    console.log('next step ')
    return this.http.delete(this.url + 'User/removeUser/' + id);
  }

  getEmployeeWithStatistics(id: string) {
    return this.http.get(this.url + 'Employee/GetEmployeeWithStatistics?userId=' + id);
  }

  async addMultiEmployeeArabicInfo(employees: any[]): Promise<boolean> {
    var withErrors = false;
    employees.forEach(employee => {
      this.http.post(this.url + 'Employee', employee).subscribe(
        (response) => {
          console.log(response)
        },
        (error) => {
          withErrors = true;
          console.log("ereor in service multi ", error.error)
        });
    });
    return withErrors;
  }

  getArabicInfo(sanctionId: number ): Observable<any> {
    return this.http.get<any>(this.url + 'Employee/getArInfo?sanctionId=' + sanctionId);
  }
}
