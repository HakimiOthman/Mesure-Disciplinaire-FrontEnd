import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HrSanctionComponent } from './hr-sanction.component';

describe('HrSanctionComponent', () => {
  let component: HrSanctionComponent;
  let fixture: ComponentFixture<HrSanctionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ HrSanctionComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HrSanctionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
