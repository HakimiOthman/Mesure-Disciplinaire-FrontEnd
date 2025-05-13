import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeNewStatusComponent } from './employee-new-status.component';

describe('EmployeeNewStatusComponent', () => {
  let component: EmployeeNewStatusComponent;
  let fixture: ComponentFixture<EmployeeNewStatusComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EmployeeNewStatusComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EmployeeNewStatusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
