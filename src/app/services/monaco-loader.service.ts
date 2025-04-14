import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class MonacoLoaderService {
  private monacoLoaded = false;

  load(): Promise<void> {
    return new Promise((resolve) => {
      if (this.monacoLoaded) return resolve();

      const baseUrl = 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.45.0/min/';

      const loaderScript = document.createElement('script');
      loaderScript.src = baseUrl + 'vs/loader.min.js';
      loaderScript.onload = () => {
        (window as any).require.config({ paths: { vs: baseUrl + 'vs' } });
        (window as any).require(['vs/editor/editor.main'], () => {
          this.monacoLoaded = true;
          resolve();
        });
      };
      document.body.appendChild(loaderScript);
    });
  }
}
