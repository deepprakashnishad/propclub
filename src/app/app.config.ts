import { ApplicationConfig, importProvidersFrom, provideZoneChangeDetection, InjectionToken } from '@angular/core';
import {provideNativeDateAdapter} from '@angular/material/core';
import { provideRouter } from '@angular/router';
import { AuthenticationService } from './services/auth-services/authentication.service';
import { AuthenticationServiceMock } from './services/auth-services/authentication.mock';
import { HttpClientModule } from '@angular/common/http'; // 👈 important
import { TranslateModule, TranslateLoader } from "@ngx-translate/core";
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { provideAnimations } from '@angular/platform-browser/animations';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideCharts, withDefaultRegisterables } from 'ng2-charts';

// // Import interceptors
import { AuthInterceptor } from './interceptors/auth-interceptor';
import { LoggingInterceptor } from './interceptors/logging-interceptor';
import { LoaderInterceptor } from './interceptors/loader-interceptor';
// import { initializeApp, provideFirebaseApp } from '@angular/fire/app';
// import { initializeAppCheck, ReCaptchaEnterpriseProvider, provideAppCheck } from '@angular/fire/app-check';
// import { getMessaging, provideMessaging } from '@angular/fire/messaging';
// import { getStorage, provideStorage } from '@angular/fire/storage';
// import { getRemoteConfig, provideRemoteConfig } from '@angular/fire/remote-config';
// import { getVertexAI, provideVertexAI } from '@angular/fire/vertexai';
import { AppComponent } from './app.component';

import { isBrowser } from './utils/platform'; // import this

// Create the InjectionToken for Window
export const WINDOW = new InjectionToken<Window | undefined>('WindowToken');

// Factory function to return the global window object
export function windowFactory(): Window | undefined {
  return typeof window !== 'undefined' ? window : undefined;
}

/*export const firebaseGoodActConfig = {
  apiKey: "AIzaSyCxGjyohdgsmJM3uteNGGfAUrzXh3qY-ww",
  authDomain: "good-act.firebaseapp.com",
  projectId: "good-act",
  storageBucket: "good-act.appspot.com",
  messagingSenderId: "769896398353",
  appId: "1:769896398353:web:6d2873cc864e1495927bb0",
  measurementId: "G-T3FZ3Q73RL"
};*/

import { HttpLoaderFactory } from './utils/translate-loader';

// Factory function for TranslateLoader
// const httpLoaderFactory = (http: HttpClient) => new TranslateHttpLoader(http, '/assets/i18n/', '.json');

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideClientHydration(withEventReplay()),
    provideAnimations(),
    importProvidersFrom(BrowserAnimationsModule),
    provideNativeDateAdapter(),
    provideHttpClient(withInterceptors([AuthInterceptor, LoaderInterceptor, LoggingInterceptor])),
    importProvidersFrom([
      HttpClientModule,
      TranslateModule.forRoot({
        loader: {
          provide: TranslateLoader,
          useFactory: HttpLoaderFactory,
          deps: [HttpClient],
        },
      })
    ]), 
    provideCharts(withDefaultRegisterables()),
    {
      provide: WINDOW,
      useFactory: windowFactory,
    },
    /*(isBrowser()?[
      provideFirebaseApp(() => initializeApp(firebaseGoodActConfig)), 
      provideAppCheck(() => {
        const provider = new ReCaptchaEnterpriseProvider("6LfMxwQrAAAAAICMsjB4aLOg_H11dFFUqCyIBV2b");
        return initializeAppCheck(undefined, { provider, isTokenAutoRefreshEnabled: true });
      }), 
      provideMessaging(() => getMessaging()), 
      provideStorage(() => getStorage()), 
      provideRemoteConfig(() => getRemoteConfig()), 
      provideVertexAI(() => getVertexAI())
    ]:[])*/
  ]
};
