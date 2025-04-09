import { inject } from '@angular/core';
import { HttpEvent, HttpInterceptorFn, HttpHandlerFn, HttpRequest } from '@angular/common/http';
import { retry, catchError } from 'rxjs/operators';
import { AuthenticationService } from './../services/auth-services/authentication.service';

export const AuthInterceptorSkipHeader = 'AuthInterceptorSkipHeader';

export const AuthInterceptor: HttpInterceptorFn = (req: HttpRequest<any>, next: HttpHandlerFn) => {
  const authenticationService = inject(AuthenticationService);

  if (req.headers.has(AuthInterceptorSkipHeader)) {
    console.log("Skipping authorization header");
    const headers = req.headers.delete(AuthInterceptorSkipHeader);
    return next(req.clone({ headers }));
  }

  // Get the auth token from the service.
  const authToken = authenticationService.getTokenOrOtherStoredData();
  /*if (!authToken) {
    console.log("Name: ", authenticationService.getTokenOrOtherStoredData("name"));
    console.log("Mobile: ", authenticationService.getTokenOrOtherStoredData("mobile"));
    console.log("Email: ", authenticationService.getTokenOrOtherStoredData("email"));
    console.log("Token: ", authenticationService.getTokenOrOtherStoredData("token"));
    console.log("TAC: ", authenticationService.getTokenOrOtherStoredData("tac"));
  }*/

  // Clone the request and append the Authorization header
  const authReq = req.clone({
    headers: req.headers.append('Authorization', 'Bearer ' + authToken)
  });

  return next(authReq).pipe(
    retry(0),
    catchError(authenticationService.handleError('Authorization failed...', null))
  );
};
