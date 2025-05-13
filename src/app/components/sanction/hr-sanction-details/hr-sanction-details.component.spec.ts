import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HrSanctionDetailsComponent } from './hr-sanction-details.component';

describe('HrSanctionDetailsComponent', () => {
  let component: HrSanctionDetailsComponent;
  let fixture: ComponentFixture<HrSanctionDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ HrSanctionDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HrSanctionDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
