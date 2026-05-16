import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const sessionInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const sessionId = auth.getSessionId();

  if (sessionId) {
    const cloned = req.clone({ headers: req.headers.set('X-Session-Id', sessionId) });
    return next(cloned);
  }

  return next(req);
};
