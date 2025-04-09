import { inject } from '@angular/core';
import { HttpInterceptorFn, HttpEvent, HttpHandlerFn, HttpRequest, HttpResponse } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { LoaderService } from './../services/loader.service';
import { IsBackgroundRequestHeader } from '../my-constants';

export const LoaderInterceptor: HttpInterceptorFn = (req: HttpRequest<any>, next: HttpHandlerFn) => {
  const loaderService = inject(LoaderService);

  if (req.headers.has(IsBackgroundRequestHeader)) {
    console.log("Background request.");
    const headers = req.headers.delete(IsBackgroundRequestHeader);
    return next(req.clone({ headers }));
  }

  loaderService.show();

  return next(req).pipe(
    tap({
      next: (event: HttpEvent<any>) => {
        if (event instanceof HttpResponse) {
          loaderService.hide();
        }
      },
      error: () => loaderService.hide(),
    })
  );
};
