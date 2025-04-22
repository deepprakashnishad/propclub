import { Component, Input, Output, EventEmitter } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';

@Component({
  selector: 'app-loading-button',
  standalone: true,
  imports: [MatButtonModule, MatProgressSpinnerModule],
  templateUrl: './loading-button.component.html',
  styleUrls: ['./loading-button.component.scss']
})
export class LoadingButtonComponent {
  @Input() label: string = 'Submit';
  @Input() loadingLabel: string = 'Processing...';
  @Input() color: 'primary' | 'accent' | 'warn' = 'primary';
  @Input() disabled: boolean = false;

  @Input() action!: () => Promise<any> | void;

  isLoading = false;

  async onClick() {
    if (this.disabled || this.isLoading || !this.action) return;

    this.isLoading = true;

    try {
      const result = this.action();

      // If action returns a Promise, wait for it
      // if (result instanceof Promise) {
        await result;
      // }

      // If action is void, assume it handles everything (like in your case)
    } catch (err) {
      console.error('Button action failed', err);
    } finally {
      this.isLoading = false;
    }
  }
}
