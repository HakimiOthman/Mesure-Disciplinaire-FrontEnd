import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Employee } from '../models/employee';
import { Observable } from 'rxjs';
import { AddUser } from '../models/add-user';
import { AddEmployeeWithAccountPayload } from '../models/AddEmployeeWithAccountPayload';


@Injectable({
  providedIn: 'root'
})
export class EmployeeService {
  private url = 'https://localhost:7155/api/Employee'

  constructor(private http: HttpClient) { }

  getEmployees(): Observable<Employee[]> {
    return this.http.get<Employee[]>(this.url);
  }
  getEmployeeById(id: string) {
    return this.http.get<Employee>(this.url + '/' + id);
  }
  getEmployeesByBU(bu: string): Observable<Employee[]> {
    const buUrl = `${this.url}/BU?bu=${encodeURIComponent(bu)}`;
    return this.http.get<Employee[]>(buUrl)
  }
  addFullEmployeeWithAccount(data: AddEmployeeWithAccountPayload): Observable<any> {
    console.log("Data to send:", data);
    return this.http.post(`${this.url}/addFullEmployee`, data);
  }
  updateFullEmployeeWithAccount(data: any): Observable<any> {
    console.log(data);
    return this.http.put(`${this.url}/updateFullEmployee`, data);
  }

  // addEmployeeAccount(user: AddUser) {
  //   const formData = new FormData();
  //   formData.append('Id', user.id);
  //   formData.append('CIN', user.cin);
  //   formData.append('Gender', user.gender);
  //   formData.append('First_Name', user.first_Name);
  //   formData.append('Last_Name', user.last_Name);
  //   formData.append('Address', user.address);
  //   if (user.email) formData.append('Email', user.email);
  //   formData.append('password', user.password);
  //   formData.append('Hiring_Date', user.hiring_Date.toString());
  //   if (user.supervisorId) formData.append('SupervisorId', user.supervisorId);
  //   formData.append('Tel', user.tel);
  //   formData.append('status', user.status);
  //   formData.append('Position', user.position);
  //   formData.append('Local_Job_Title', user.local_Job_Title);
  //   formData.append('Site', user.site);
  //   formData.append('Department', user.department);
  //   formData.append('Business_Unit', user.business_Unit);
  //   formData.append('Segment', user.segment);
  //   formData.append('account_status', user.account_status);
  //   formData.append('role', user.role);
  //   formData.append('photo', ""); // consider using a real photo file later
  //   formData.append('creationDate', new Date().toISOString());
  //   console.log("wseeeeeeeeeeeeelt hna");
  //   return this.http.post(this.url + "/addAccount", formData);
  // }
  addEmployee(emp: Employee) {
    const formData = new FormData();
    console.log("objects")
    console.log("object to send  : ", emp)

    formData.append('Id', emp.id);
    formData.append('CIN', emp.cin);
    formData.append('Gender', emp.gender);
    formData.append('First_Name', emp.first_Name);
    formData.append('Last_Name', emp.last_Name);
    formData.append('Address', emp.address);
    if (emp.email)
      formData.append('Email', emp.email);
    formData.append('Hiring_Date', emp.hiring_Date.toString());
    if (emp.supervisorId)
      formData.append('SupervisorId', emp.supervisorId);
    formData.append('Tel', emp.tel);
    formData.append('status', emp.status);
    formData.append('Position', emp.position);
    formData.append('Local_Job_Title', emp.local_Job_Title);
    formData.append('Site', emp.site);
    formData.append('Department', emp.department);
    formData.append('Business_Unit', emp.business_Unit);
    formData.append('Segment', emp.segment);
    formData.append('withAccount', emp.withAccount.toString());
    formData.append('birth_date', emp.birth_date.toString())


    // formData.append('contract_Type', emp.contract_Type);s
    console.log("object to send  : ", formData)
      ;
    return this.http.post(this.url, formData);
  }
  updateEmployee(id: string, emp: Employee) {
    console.log("object to send : ", emp);
    return this.http.put(this.url + "/" + id, emp);
  }

  addMultiEmployees(employees: Employee[]): Promise<boolean> {
    console.log(employees);
    return this.http.post<boolean>(this.url + '/addMultiple', employees)
      .toPromise()
      .then(() => true)
      .catch(err => {
        console.error("HTTP Error:", err);
        return false;
      });
  }



  // async addMultiEmployees(employees: Employee[]): Promise<boolean> {
  //   try {
  //     // Use Promise.all to wait for all requests to complete
  //     const results = await Promise.all(employees.map(employees => {
  //       return new Promise<boolean>((resolve) => {
  //         this.http.post(`${this.url}/addMultiple`, employees).subscribe(
  //           (response) => {
  //             console.log(response);
  //             resolve(true); // Request succeeded
  //           },
  //           (error) => {
  //             console.log("error in service multi ", error);
  //             resolve(false); // Request failed
  //           }
  //         );
  //       });
  //     }));

  //     // Check if any requests failed
  //     return !results.includes(false);
  //   } catch (error) {
  //     console.error("Error in addMultiUsers:", error);
  //     return false;
  //   }
  // }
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
    // console.log('next step ')
    return this.http.delete(this.url + '/' + id);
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

  getArabicInfo(sanctionId: number): Observable<any> {
    return this.http.get<any>(this.url + 'Employee/getArInfo?sanctionId=' + sanctionId);
  }
}
