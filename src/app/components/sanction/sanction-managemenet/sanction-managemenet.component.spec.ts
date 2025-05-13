import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SanctionManagemenetComponent } from './sanction-managemenet.component';

describe('SanctionManagemenetComponent', () => {
  let component: SanctionManagemenetComponent;
  let fixture: ComponentFixture<SanctionManagemenetComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SanctionManagemenetComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SanctionManagemenetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
