import { Injectable } from '@angular/core';
import {  HubConnection, HubConnectionBuilder, HttpTransportType } from '@microsoft/signalr';

@Injectable({
  providedIn: 'root'
})
export class DeleteUserExampleService {
  connection!: HubConnection;
  constructor() { 
    //this.startConnection();
  }

  startConnection = () => { 
    this.connection = new HubConnectionBuilder()
      .withUrl('https://localhost:7155/notification', {
        skipNegotiation: true,
        transport: HttpTransportType.WebSockets
      })
      .build();
    this.connection.start()
      .then(() => 
        {
          console.log("connection start")
          this.askServerListener();
          this.askServer();
        }
      )
      .catch(err => console.log('Error while starting connection: ' + err))
  }
  // call server method
  askServer (){
    console.log("ask server")
    this.connection.invoke('askServer', 'message to send to the server')
    .then(() => {
      console.log('after asking the server')
    })
      .catch(err => console.error(err))
      console.log('final step ');
  }

  // recieve server response
  askServerListener(){
    console.log("ask server listener")
    this.connection.on('askServerResponse', (message) => {
      console.log("message comming from server by listner ", message);
      //alert(message)
    });}
  // addNotificationListener (callback: (message: string) => void ) {
  //   this.connection.on('fromHub', (message) => {
  //     callback(message);
  //   });
  // }
  

  // public sendNotificationToSpecificUser(userId: string , message : string){
  //   this.connection.on('fromHub', (message, userId) => {
  //     alert(message + " | " + userId);
  //   });
  // }

}
