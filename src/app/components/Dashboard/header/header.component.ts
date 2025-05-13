import { Component } from '@angular/core';
import { Subscription } from 'rxjs';
import { NotificationService } from 'src/app/services/notification/notification.service';
import { UserService } from 'src/app/services/user.service';

const frLocale = import('date-fns/locale/fr');

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent {
  constructor( private notificationService : NotificationService ) { }
  overlayVisible: boolean = false;
  notifications?: any[]  = [];
  photo: string = "https://localhost:7155/"
  private notificationsSubscription: Subscription = new Subscription();


  toggle() {
      this.overlayVisible = !this.overlayVisible;
      console.log(this.notifications)
      console.log(this.notificationsSubscription)
  }
  
  async ngOnInit() {
    const  userId = localStorage.getItem('userId') ?? ""; 
    this.photo += localStorage.getItem('photo')!='' ? localStorage.getItem('photo') : "Profiles/user-1.jpg"
    console.log(this.photo)
    this.notificationsSubscription = this.notificationService.notifications$.subscribe(
      (notifications: any) => {
      this.notifications = notifications;
    }, error => 
    {
      console.log(error); 
    });
  }


  logout(){
    localStorage.removeItem('token');
  }
}
