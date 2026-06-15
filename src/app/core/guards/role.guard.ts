import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthStore } from '../store/auth.store';
import { UserRole } from '../../shared/models/user.model';

export const roleGuard = (requiredRole: UserRole): CanActivateFn => {
  return (route, state) => {
    const authStore = inject(AuthStore);
    const router = inject(Router);

    if (!authStore.isAuthenticated()) {
      router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
      return false;
    }

    if (authStore.userRole() === requiredRole || authStore.userRole() === UserRole.Admin) {
      return true;
    }

    router.navigate(['/unauthorized']);
    return false;
  };
};
