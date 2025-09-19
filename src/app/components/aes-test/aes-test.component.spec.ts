import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AesTestComponent } from './aes-test.component';

describe('AesTestComponent', () => {
  let component: AesTestComponent;
  let fixture: ComponentFixture<AesTestComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AesTestComponent]
    });
    fixture = TestBed.createComponent(AesTestComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
