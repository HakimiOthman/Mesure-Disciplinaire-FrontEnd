import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddSanctionRequestComponent } from './add-sanction-request.component';

describe('AddSanctionRequestComponent', () => {
  let component: AddSanctionRequestComponent;
  let fixture: ComponentFixture<AddSanctionRequestComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AddSanctionRequestComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddSanctionRequestComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
