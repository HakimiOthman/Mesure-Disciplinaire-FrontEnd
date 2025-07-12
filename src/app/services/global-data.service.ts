import { Injectable } from '@angular/core';
import { Subject } from '@microsoft/signalr';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class GlobalDataService {
  // For Data 
  private globalData = new BehaviorSubject<any>({
    sanctionId: null,
    userId: null,
    decision: null,
    pvDate: null,
  });

  currentData = this.globalData.asObservable();

  // for user arabic data
  private userData = new BehaviorSubject<any>({
    employee: null,
    representantTE: null,
    datetimeMeeting: null,
    titleAr: null,
    statment: null
  });
  currentUserData = this.userData.asObservable();

  public mapPeriod = new BehaviorSubject<any>({
    period: null,
    startDate: null,
    endDate: null
  });
  currentMapData = this.mapPeriod.asObservable();


  // For Events 
  private invokeFunctionSubject = new BehaviorSubject<any>(null);

  // Expose the observable (read-only) part of the subject
  invokedFunction$: Observable<any> = this.invokeFunctionSubject.asObservable();

  private invokeMeetingFunctionSubject = new BehaviorSubject<{ functionName: string, data: any } | null>(null);
  invokedMeetingFunction$: Observable<{ functionName: string, data: any } | null> = this.invokeFunctionSubject.asObservable();

  // send response : 
  private responseSubject = new BehaviorSubject<any>(null);
  response$: Observable<any> = this.responseSubject.asObservable();
  // currentMeetingIdValue: any;
  // currentDecisionValue: any;
  // Add BehaviorSubjects for MeetingId and Decision (better than plain variables)
  private meetingIdSubject = new BehaviorSubject<any>(null);
  currentMeetingId$ = this.meetingIdSubject.asObservable();

  private decisionSubject = new BehaviorSubject<any>(null);
  currentDecision$ = this.decisionSubject.asObservable();



  // Method to get current MeetingId value (sync)
  get currentMeetingIdValue(): any {
    return this.meetingIdSubject.getValue();
  }

  // // Method to update decision
  // updateDecision(newDecision: any) {
  //   this.decisionSubject.next(newDecision);

  //   // Also update your globalData BehaviorSubject's decision property for consistency
  //   const currentData = this.globalData.value;
  //   const updatedData = { ...currentData, decision: newDecision };
  //   this.globalData.next(updatedData);
  // }

  // Method to get current decision value (sync)
  get currentDecisionValue(): any {
    return this.decisionSubject.getValue();
  }
  constructor() { }

  initilazeData(data: any) {
    this.globalData.next(data);
  }

  updateDecision(newDecision: any) {
    const currentData = this.globalData.value;
    const updatedData = { ...currentData, decision: newDecision };
    this.globalData.next(updatedData);
  }
  // I will use it also in saving licenciement date
  updatePvDate(newPvDate: Date) {
    const currentData = this.globalData.value;
    const updatedData = { ...currentData, pvDate: newPvDate };
    this.globalData.next(updatedData);
  }

  upDateTimeMeeting(newDateTimeMeeting: Date) {
    const currentData = this.userData.value;
    const updatedData = { ...currentData, datetimeMeeting: newDateTimeMeeting };
    this.userData.next(updatedData);
  }
  updateSanctionId(newSanctionId: any) {
    const currentData = this.globalData.value;
    const updatedData = { ...currentData, sanctionId: newSanctionId };
    this.globalData.next(updatedData);
  }
  updateUserData(newUserData: any) {
    this.userData.next(newUserData);

  }
  updateUserId(newUserId: any) {
    const currentData = this.globalData.value;
    const updatedData = { ...currentData, userId: newUserId };
    this.globalData.next(updatedData);
  }
  invokeSending(data: any) {
    this.invokeFunctionSubject.next(data);
  }
  setMapPeriod(data: any) {

    this.mapPeriod.next(data);
  }

  invokeMeetingFunction(functionName: string) {
    this.invokeFunctionSubject.next({ functionName });
  }

  sendResponse(response: any) {
    this.responseSubject.next(response);
  }
} 
