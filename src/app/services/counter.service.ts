import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class CounterService {
  animateCounter(target: number, duration: number, callback: (val: number) => void) {
    let start = 0;
    const step = Math.ceil(target / (duration / 16)); // Smooth animation steps
    const interval = setInterval(() => {
      start += step;
      if (start >= target) {
        start = target;
        clearInterval(interval);
      }
      callback(start);
    }, 16);
  }
}
