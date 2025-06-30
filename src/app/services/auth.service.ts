import { Injectable } from '@angular/core';
import { User } from '../models/user';
import { Observable, throwError } from 'rxjs'
import { HttpClient } from '@angular/common/http';
import { catchError, take } from 'rxjs/operators';
import { UserRegister } from '../models/user-register';
import { jwtDecode } from 'jwt-decode';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor(private http: HttpClient) { }
  data: User | undefined;
  isLoading = true;
  hasError = false;
  private action$: Observable<User> | undefined;

  test() {
    return this.http.get('https://localhost:7155/api/Auth/test').pipe(
      catchError(error => {
        console.error('Error fetching data:', error);
        return throwError(error);
      })
    );
  }


  getUserDetails(user: User): Observable<User> {

    return this.http.post<User>('https://localhost:7155/api/Auth/login', user);
  }

  registerUser(user: UserRegister): Observable<UserRegister> {
    console.log(user)

    return this.http.post<UserRegister>('https://localhost:7155/api/Auth/register', user);
  }

  isAuthenticated(): boolean {
    return localStorage.getItem('token') !== null;
  }

  getUserRole(): string {
    const token = localStorage.getItem('token');
    var role = "";
    if (token) {
      const decodedToken = jwtDecode(token) as { [key: string]: any };
      console.log("============> Token data : ", decodedToken)
      role = decodedToken["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] as string;
      const userId = decodedToken["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"] as string;
      const EmployeeId = decodedToken["employee_id"];
      const photo = decodedToken["photo"] as string;
      localStorage.setItem('userId', userId);
      localStorage.setItem('photo', photo);
      localStorage.setItem('EmployeeId', EmployeeId);

      //console.log(role);
    }
    return role;
  }
  getUserBU() {
    const token = localStorage.getItem('token');
    var bu = "";
    if (token) {
      const decodedToken = jwtDecode(token) as { [key: string]: any };
      bu = decodedToken["Business_Unit"] as string;
      console.log("BU==",bu);
    }
    return bu;
  }
  // Split System Roles 
  isAdmin(): boolean {
    return this.getUserRole() === 'admin';
  }
  isSuperAdmin(): boolean {
    return this.getUserRole() === 'superadmin';
  }
  isChief(): boolean {
    return this.getUserRole() === 'chief';
  }


}
