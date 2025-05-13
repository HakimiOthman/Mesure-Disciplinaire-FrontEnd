import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DecisionStepComponent } from './decision-step.component';

describe('DecisionStepComponent', () => {
  let component: DecisionStepComponent;
  let fixture: ComponentFixture<DecisionStepComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DecisionStepComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DecisionStepComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
