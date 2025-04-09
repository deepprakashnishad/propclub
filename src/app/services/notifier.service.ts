import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable({
  providedIn: 'root',
})
export class NotifierService {
  private snackBar = inject(MatSnackBar); // ✅ Use MatSnackBar directly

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
    if(panelClass==="error"){
      this.showMessage(message, 'notifier-error', duration);
    } else if(panelClass==="success"){
      this.showMessage(message, 'notifier-success', duration);
    } else if(panelClass==="info"){
      this.showMessage(message, 'notifier-info', duration);
    } else if(panelClass==="warning"){
      this.showMessage(message, 'notifier-warning', duration);
    }
  }

  private showMessage(message: string, panelClass: string, duration: number) {
    this.snackBar.open(message, 'Close', {
      duration,
      "panelClass": panelClass,
      horizontalPosition: 'right',
      verticalPosition: 'top',
    });
  }
}
