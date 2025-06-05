import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UpdateSanctionComponent } from './update-sanction.component';

describe('UpdateSanctionComponent', () => {
  let component: UpdateSanctionComponent;
  let fixture: ComponentFixture<UpdateSanctionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UpdateSanctionComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UpdateSanctionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
