import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { signal } from '@angular/core';
import { ResponsiveNavComponent } from './responsive-nav.component';
import { AuthStore } from '../../../core/store/auth.store';
import { AuthService } from '../../../core/services/auth.service';

describe('ResponsiveNavComponent', () => {
  let component: ResponsiveNavComponent;
  let fixture: ComponentFixture<ResponsiveNavComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ResponsiveNavComponent, RouterTestingModule],
      providers: [
        { provide: AuthStore, useValue: { isAuthenticated: signal(false), userRole: signal(null) } },
        { provide: AuthService, useValue: { logout: () => {} } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ResponsiveNavComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
