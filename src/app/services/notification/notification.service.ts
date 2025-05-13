import { Injectable } from '@angular/core';
import {  HubConnection, HubConnectionBuilder, HttpTransportType, LogLevel } from '@microsoft/signalr';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { format, isToday, differenceInSeconds, differenceInMinutes, differenceInHours, differenceInDays } from 'date-fns';

const frLocale = import('date-fns/locale/fr');

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  connection!: HubConnection;
  url = 'https://localhost:7155/';
  private notificationsSubject = new BehaviorSubject<any[]>([]);
  notifications$ = this.notificationsSubject.asObservable();
  frLocaleData: any;

  // private notificationData: any;
  
  constructor( private http: HttpClient ) { 
    console.log('this is notification service')
    this.getNotification();
    this.startConnection();
    this.getNotification();
    this.addListener();
    
  }
  async getNotification(){
    this.frLocaleData = await frLocale;
    await this.http.get(this.url + 'Notifications?id=' + localStorage.getItem('userId'))
    .subscribe((data: any) => {
      this.notificationsSubject.next(data.map((item:any) => {
        return this.changeNotificationFormat(item);
    }));
  });
  }

  private changeNotificationFormat(item: any) {
    const date = new Date(item.dateTime as string);
      let formattedDateTime: string;

      if (isToday(date)) {
        const now = new Date();
        const seconds = differenceInSeconds(now, date);
        const minutes = differenceInMinutes(now, date);
        const hours = differenceInHours(now, date);

        if (seconds < 60) {
          formattedDateTime = `il y a ${seconds} secondes `;
        } else if (minutes < 60) {
          formattedDateTime = `il y a ${minutes} minutes `;
        } else if (hours < 24) {
          formattedDateTime = `il y a ${hours} heures `;
        } else {
          const days = differenceInDays(now, date);
          formattedDateTime = `il y a ${days} days `;
        }
      } else {
        formattedDateTime = format(date, 'MMMM d, YYYY HH:mm', { locale: this.frLocaleData.default });
      }
      return {
        ...item,
        dateTime: date,
        formattedDateTime: formattedDateTime
      };
      
  }

  private startConnection() {
    const userId = 'exampleUserId'; // Replace this with the actual user ID

    this.connection = new HubConnectionBuilder()
      .withUrl(`https://localhost:7155/notification?userId=${userId}`)
      .withAutomaticReconnect() // Enable automatic reconnect
      .configureLogging(LogLevel.Information) // Enable detailed logging
      .build();

    this.connection.start()
      .then(() => console.log('SignalR connection started.'))
      .catch(err => console.error('Error while starting SignalR connection: ', err));

    this.connection.onclose(error => {
      console.error('SignalR connection closed with error: ', error);
      setTimeout(() => this.startConnection(), 5000); // Attempt to reconnect after 5 seconds
    });
  }
  
  private addListener() {
    console.log('add a listener')
    this.connection.on('RecievNotification', (message: any) => {
      this.notificationsSubject.next([...this.notificationsSubject.value,this.changeNotificationFormat(message.result) ]);
      console.log(this.notificationsSubject.value)
    });
  }


  // getNotificationObservable() {
  //   alert("this is new notification ")
  //   return this.notificationData;
  // }
}
