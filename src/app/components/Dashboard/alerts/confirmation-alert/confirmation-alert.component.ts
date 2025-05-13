import { Component, ComponentRef, EventEmitter, Input, Output, Optional } from '@angular/core';

@Component({
  selector: 'app-confirmation-alert',
  templateUrl: './confirmation-alert.component.html',
  styleUrls: ['./confirmation-alert.component.css']
})
export class ConfirmationAlertComponent {
  visible: boolean = false;
  @Input() title?: string ;
  @Input() message?: string ;
  
  @Output() confirmationEvent : EventEmitter<any> = new EventEmitter<any>();
  
  addUser(){
    this.confirmationEvent.emit(true);
    document.getElementById('close')?.click();
  }

  removeUser(){
    this.confirmationEvent.emit(true);
    document.getElementById('close')?.click();
  }
  
}
