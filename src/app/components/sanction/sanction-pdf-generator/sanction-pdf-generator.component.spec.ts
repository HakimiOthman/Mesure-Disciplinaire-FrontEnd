import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SanctionPdfGeneratorComponent } from './sanction-pdf-generator.component';

describe('SanctionPdfGeneratorComponent', () => {
  let component: SanctionPdfGeneratorComponent;
  let fixture: ComponentFixture<SanctionPdfGeneratorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SanctionPdfGeneratorComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SanctionPdfGeneratorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
