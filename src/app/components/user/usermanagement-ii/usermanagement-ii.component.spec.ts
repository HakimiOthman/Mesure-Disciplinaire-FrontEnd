import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UsermanagementIIComponent } from './usermanagement-ii.component';

describe('UsermanagementIIComponent', () => {
  let component: UsermanagementIIComponent;
  let fixture: ComponentFixture<UsermanagementIIComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UsermanagementIIComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UsermanagementIIComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
