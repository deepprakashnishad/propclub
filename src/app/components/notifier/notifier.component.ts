import { Component, inject } from '@angular/core';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-notifier',
  standalone: true,
  imports: [CommonModule, MatSnackBarModule],
  template: '',
})
export class NotifierComponent {
  private snackBar = inject(MatSnackBar);

  showMessage(message: string, type: 'success' | 'error' | 'info', duration: number = 3000) {
    let panelClass = '';

    switch (type) {
      case 'success':
        panelClass = 'notifier-success';
        break;
      case 'error':
        panelClass = 'notifier-error';
        break;
      case 'info':
        panelClass = 'notifier-info';
        break;
    }

    const snackRef = this.snackBar.open(message, 'Close', {
      duration: duration,
      panelClass: [panelClass],
      horizontalPosition: 'right',
      verticalPosition: 'top',
    });

    snackRef.onAction().subscribe(() => {
      snackRef.dismiss(); // Manually dismiss
    });
  }
}
