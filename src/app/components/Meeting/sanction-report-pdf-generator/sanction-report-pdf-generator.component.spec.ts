import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SanctionReportPdfGeneratorComponent } from './sanction-report-pdf-generator.component';

describe('SanctionReportPdfGeneratorComponent', () => {
  let component: SanctionReportPdfGeneratorComponent;
  let fixture: ComponentFixture<SanctionReportPdfGeneratorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SanctionReportPdfGeneratorComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SanctionReportPdfGeneratorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
