import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AddUser } from '../models/add-user';
import { AddAccount } from '../models/add-Account';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private url = 'https://localhost:7155/api/User'
  constructor( private http : HttpClient) { }

  getUserById(id: string){
    return this.http.get(this.url + '/' + id);
  }
  getUsers(){
    return this.http.get(this.url);
  }
  getUsersByBU(bu: string){
    const buUrl = `${this.url}/BU?bu=${encodeURIComponent(bu)}`;
    return this.http.get(buUrl);
  }

  getUsersBasedOnRole(role: string, bu?: string){
    if (role === 'superadmin') {
      return this.getUsers();
    } else if (role === 'admin' && bu) {
      return this.getUsersByBU(bu);
    } else {
      throw new Error('Unauthorized access');
    }
  }
  
  addUser(user : AddUser , photo : File | undefined, send: boolean = false)
  {
    const formData = new FormData();
    if(photo)
      formData.append('photo', photo);
    
    console.log('photo', photo)
    formData.append('Id', user.id);
    formData.append('CIN', user.cin);
    formData.append('First_Name', user.first_Name);
    formData.append('Last_Name', user.last_Name);
    if( user.email)
      formData.append('Email', user.email);
    if( user.password)
      formData.append('Password', user.password);

    if( user.supervisorId)
      formData.append('SupervisorId', user.supervisorId ); 

    formData.append('Account_Status', user.account_Status);
    formData.append('Role', user.role);
    console.log("object to send  : ",formData)
    ;
    return this.http.post(this.url + '?send='+send, formData);
  }

  getUserDetails(id: string)
  {
    return this.http.get(this.url + '/' + id);
  }
  updateUserAccount(id : string, data : any){
    return this.http.put(this.url + '/updateAccount/'+ id, data);
  }
  updateUser( id: string, photo : File | undefined, user: AddUser){
    const formData = new FormData();
    if(photo)
      formData.append('photo', photo);
    
    console.log('photo', photo)
    formData.append('Id', user.id);
    formData.append('CIN', user.cin);
    formData.append('First_Name', user.first_Name);
    formData.append('Last_Name', user.last_Name);
    if( user.email)
      formData.append('Email', user.email);
    if( user.password)
      formData.append('Password', user.password);
    else 
      formData.append('Password', '');
   
    formData.append('Account_Status', user.account_Status);
    formData.append('Role', user.role);
    console.log("object to send  : ",user.role)
    ;
    return this.http.put(this.url + '/' + id , formData); 
  }
  createUserAccount(userAccount: any, sendByEmail: boolean): Observable<any> {
    const payload = {
      ...userAccount,
      sendByEmail: sendByEmail
    };
    console.log(payload);
    return this.http.post(`${this.url}`, payload);
  }
  addAccount(account: AddAccount, employeeId: string, send: boolean): Observable<any> {
    const payload = {
      account: account,
      employeeId: employeeId,
      sendByEmail: send
    };
    return this.http.post(`${this.url}/accounts`, payload);
  }

  deleteUser( id : string ) {
    return this.http.delete(this.url+'/'+id);
  }
  removeUser( id:string){
    return this.http.delete( this.url+ '/removeUser/'+ id)
  }
  verifyAccount( id : string ) {
    return this.http.post(`${this.url}/id?id=${id}`, {});
  }
  //modifier
  async addMultiUsers(users: AddUser[]): Promise<boolean> {
    try {
      // Use Promise.all to wait for all requests to complete
      const results = await Promise.all(users.map(user => {
        console.log('user', user);
        return new Promise<boolean>((resolve) => {
          this.http.post(this.url + '/createOrUpdate?send=true', user).subscribe(
            (response) => {
              console.log(response);
              resolve(true); // Request succeeded
            },
            (error) => {
              console.log("error in service multi ", error);
              resolve(false); // Request failed
            }
          );
        });
      }));
      
      // Check if any requests failed
      return !results.includes(false);
    } catch (error) {
      console.error("Error in addMultiUsers:", error);
      return false;
    }
  }


  // addAccount( account : AddAccount, id : string, send : boolean) {
  //   return this.http.put( this.url + '/addAccount/'+ id + '?send=' + send, account );
  // } 
}
