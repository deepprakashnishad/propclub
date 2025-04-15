import { Injectable, Inject, Injector, PLATFORM_ID } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class NotifierService {
  private snackBar: MatSnackBar | null = null;

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private injector: Injector
  ) {
    if (isPlatformBrowser(this.platformId)) {
      this.snackBar = this.injector.get(MatSnackBar);
    }
  }

  success(message: string, duration: number = 3000) {
    this.showMessage(message, 'notifier-success', duration);
  }

  error(message: string, duration: number = 3000) {
    this.showMessage(message, 'notifier-error', duration);
  }

  info(message: string, duration: number = 3000) {
    this.showMessage(message, 'notifier-info', duration);
  }

  warning(message: string, duration: number = 3000) {
    this.showMessage(message, 'notifier-warning', duration);
  }

  notify(panelClass: string, message: string, duration: number = 3000){
    switch (panelClass) {
      case 'error':
        this.error(message, duration); break;
      case 'success':
        this.success(message, duration); break;
      case 'info':
        this.info(message, duration); break;
      case 'warning':
        this.warning(message, duration); break;
    }
  }

  private showMessage(message: string, panelClass: string, duration: number) {
    if (!this.snackBar) return;
    this.snackBar.open(message, 'Close', {
      duration,
      panelClass,
      horizontalPosition: 'right',
      verticalPosition: 'top',
    });
  }
}
