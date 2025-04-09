import { HttpInterceptorFn, HttpEvent, HttpHandlerFn, HttpRequest, HttpResponse, HttpErrorResponse } from '@angular/common/http';
import { finalize, tap } from 'rxjs/operators';

export const LoggingInterceptor: HttpInterceptorFn = (req: HttpRequest<any>, next: HttpHandlerFn) => {
  const started = Date.now();
  let ok: string;

  return next(req).pipe(
    tap({
      next: (event: HttpEvent<any>) => {
        ok = event instanceof HttpResponse ? 'succeeded' : '';
      },
      error: (error: HttpErrorResponse) => {
        ok = 'failed';
      }
    }),
    finalize(() => {
      const elapsed = Date.now() - started;
      console.log(`${req.method} "${req.urlWithParams}" ${ok} in ${elapsed} ms.`);
    })
  );
};
