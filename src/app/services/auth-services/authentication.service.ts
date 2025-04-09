import { Injectable, inject, Inject } from '@angular/core';
import { environment } from './../../../environments/environment';
import {HttpClient, HttpHeaders, HttpErrorResponse} from '@angular/common/http';
import {Observable, of, throwError} from 'rxjs';
import { BehaviorSubject } from 'rxjs';
import { retry, catchError, map, tap } from 'rxjs/operators';
import {AuthResponse} from './auth-response';
import { Router } from '@angular/router';
import { AuthInterceptorSkipHeader } from '../../interceptors/auth-interceptor';
import { NotifierService } from '../notifier.service';
import { WINDOW } from './../../app.config';

const httpOptions = {
  headers: new HttpHeaders({
    'Content-Type':  'application/json',
    AuthInterceptorSkipHeader:''    
  })
};

@Injectable({
  providedIn: 'root'
})

export class AuthenticationService {

  redirectUrl: string;
  loginUrl: string;
  signupUrl: string;
  private requestPasswordResetCodeUrl: string;
  isLoggedIn: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);

  constructor(
  	private http: HttpClient,
    private router: Router,
    private notifier: NotifierService,
    @Inject(WINDOW) private window: Window | undefined
  ) {
  	this.loginUrl = environment.baseurl+'/UserLogin/login';
    this.signupUrl = environment.baseurl + '/UserLogin';
    this.requestPasswordResetCodeUrl = environment.baseurl + '/UserLogin/resetPassword';
    if(this.window && this.getTokenOrOtherStoredData("isLoggedIn")){
      this.isLoggedIn.next(true);
    }
  }

  authorizeUser(accessListReqd: string[]):boolean{
      if (this.getTokenOrOtherStoredData()){
        if(accessListReqd===undefined || accessListReqd.length == 0){
          return true;
        }
        let permissionList:string = this.getTokenOrOtherStoredData('permissions')
        if(permissionList === undefined){
          return false;
        }

        let allowedPermissionList = permissionList.split(',')
          return accessListReqd.every((ele)=> 
          {  
            return allowedPermissionList.indexOf(ele) >=0 
          }
        )
      }else{
        return false;
      }
  }

  getTokenOrOtherStoredData(key='token') {
    try{
      if (this.window && this.window.sessionStorage.getItem(key)) {
        return this.window.sessionStorage.getItem(key);
      } else if (this.window && this.window.localStorage.getItem(key)) {
        /*let data = {
          token  : this.windowRef.this.window.localStorage.getItem('token'),
          name : this.windowRef.this.window.localStorage.getItem('name'),
          mobile : this.windowRef.this.window.localStorage.getItem('mobile'),
          email : this.windowRef.this.window.localStorage.getItem('email'),
          role : this.windowRef.this.window.localStorage.getItem('role'),
          permissions : this.windowRef.this.window.localStorage.getItem('permissions')
        }*/
        // this.storeLocalData(data, "SESSION_STORAGE")
        return this.window.localStorage.getItem(key);
      } else {
        return '';
      }
    }catch(error){
      console.log(error);
    }
    return '';
  }

  signup(registrationData): Observable<AuthResponse> {
  	const mRegistrationData = {
  		n: registrationData.name,
  		m: registrationData.mobile,
  		e: registrationData.email,
  		password: registrationData.password,
      otp: registrationData.otp,
      p: registrationData.parent?registrationData.parent.id: undefined
  	};
  	return this.http.post<AuthResponse>(
  		this.signupUrl, mRegistrationData, httpOptions)
  		.pipe(
  			retry(0),
  			catchError(this.handleError('registration', null))
  		);
  }

  createUserOnBehalf(registrationData): Observable<AuthResponse> {
    const mRegistrationData = {
      n: registrationData.name,
      m: registrationData.mobile,
      e: registrationData.email,
      p: registrationData.parent.id,
      otp: registrationData.otp
    };
    return this.http.post<AuthResponse>(
      this.signupUrl+"/createUserOnBehalf", mRegistrationData)
      .pipe(
        retry(0),
        catchError(this.handleError('Masquerade user creation', null))
      );
  }

  login(credentials): Observable<AuthResponse> {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type':  'application/json',
        'Authorization': 'Basic ' + btoa(credentials.username + ':' + credentials.password),
        AuthInterceptorSkipHeader:''
      })
    };

  	return this.http.post<AuthResponse>(
  		this.loginUrl, null, httpOptions)
  		.pipe(
  			retry(0),
  			catchError(this.handleError('login', null))
  		);
  }

  requestPasswordResetCode(username) {
    return this.http.post(this.requestPasswordResetCodeUrl, { "username": username})
      .pipe(
        retry(2),
        catchError(this.handleError('login', null))
      );
  }

  resetPassword(username, password, otp) {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'Authorization': 'Basic ' + btoa(otp + ':' + password),
        AuthInterceptorSkipHeader: ''
      })
    };

    return this.http.post<AuthResponse>(
      this.signupUrl + "/updatePasswordWithResetCode", { "username": username }, httpOptions)
      .pipe(
        retry(2),
        catchError(this.handleError('Reset Password', null))
      );
  }

  resetPasswordWithOldPassword(oldPassword, newPassword) {

    return this.http.patch<any>(
      this.signupUrl + "/updatePasswordWithOldPassword", {
        "oldPassword": oldPassword,
        "newPassword": newPassword
      })
      .pipe(
        retry(0),
        catchError(this.handleErrorNormally('Reset Password', null))
      );
  }

  logout(): void{
    this.window.localStorage.clear();
    this.window.sessionStorage.clear();
    this.router.navigate(['/login']);
    this.isLoggedIn.next(false);
  }

  storeValue(key, value, storageType): void{
    if(storageType === "LOCAL_STORAGE"){
      this.window.localStorage.setItem(key, value);
    }else if(storageType === "SESSION_STORAGE"){
      this.window.sessionStorage.setItem(key, value);
    }else{
      this.window.localStorage.setItem(key, value);
      this.window.sessionStorage.setItem(key, value);
    }
  }

  storeLocalData(data: any, storageType): void {
    if (storageType === "LOCAL_STORAGE") {
      if(data.token){
        this.window.localStorage.setItem('token', data.token );
      }
      if(data.fbToken){
        this.window.sessionStorage.setItem('fbToken', data.fbToken);
      }
      this.window.localStorage.setItem('name', data.n);
      this.window.localStorage.setItem('mobile', data.m);
      this.window.localStorage.setItem('email', data.e);
      this.window.localStorage.setItem('role', data.r);
      this.window.localStorage.setItem('permissions', data.permissions);
      this.window.localStorage.setItem('isLoggedIn', 'true');
      this.window.localStorage.setItem('id', data.id);
      this.window.localStorage.setItem('iprr', data.iprr);

      this.window.localStorage.setItem('dq', data.dq);
      this.window.localStorage.setItem('aw', data.aw);
      this.window.localStorage.setItem('curr_orbit', data.curr_orbit);
      this.window.localStorage.setItem('tac', data.tac);
      this.window.localStorage.setItem('taw', data.taw);
    } else {
      if(data.token){
        this.window.sessionStorage.setItem('token', data.token );
      }
      if(data.fbToken){
        this.window.sessionStorage.setItem('fbToken', data.fbToken);
      }
      this.window.sessionStorage.setItem('name', data.n);
      this.window.sessionStorage.setItem('mobile', data.m);
      this.window.sessionStorage.setItem('email', data.e);
      this.window.sessionStorage.setItem('role', data.r);
      this.window.sessionStorage.setItem('permissions', data.permissions);
      this.window.sessionStorage.setItem('isLoggedIn', 'true');
      this.window.sessionStorage.setItem('id', data.id);
      this.window.sessionStorage.setItem('iprr', data.iprr);

      this.window.sessionStorage.setItem('dq', data.dq);
      this.window.sessionStorage.setItem('aw', data.aw);
      this.window.sessionStorage.setItem('curr_orbit', data.curr_orbit);
      this.window.sessionStorage.setItem('tac', data.tac);
      this.window.sessionStorage.setItem('taw', data.taw);
    }
    this.isLoggedIn.next(true);
  }

  patchStoredData(data: any):void{
    Object.keys(data).forEach((key)=>{
      if(this.window.localStorage.getItem(key)){
        this.window.localStorage.setItem(key, data[key]);
      }
      if(this.window.sessionStorage.getItem(key)){
        this.window.sessionStorage.setItem(key, data[key]);
      }
    });
  }

  requestOTP(mobile, recaptchaToken=undefined): Observable<any> {
    return this.http.post(`${environment.baseurl}/UserLogin/requestOTP`, {
      type: "mobile",
      "token": recaptchaToken,
      "username": mobile
    });
  }

  verifyOTPAndSignIn(mobile, otp): Observable<AuthResponse> {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'Authorization': 'Basic ' + btoa(mobile + ':' + otp),
        AuthInterceptorSkipHeader: ''
      })
    };

    return this.http.post<AuthResponse>(`${environment.baseurl}/OTP/verifyOTPAndSignIn`, {
      type: "mobile"
    }, httpOptions);
  }

  handleForbiddenRequest(error){
    this.redirectUrl = this.router.url
    this.router.navigate(['/login', {'error':[error.error.msg]}])
    this.window.localStorage.clear();
    this.window.sessionStorage.clear();
    this.isLoggedIn.next(false);
  }

  /**
 * Handle Http operation that failed.
 * Let the app continue.
 * @param operation - name of the operation that failed
 * @param result - optional value to return as the observable result
 */
  handleError<T> (operation = 'operation', result?: T) {
    return (error: any): Observable<T> => {
      // Let the app keep running by returning an empty result.
      if(error instanceof HttpErrorResponse && error.status === 403){
        this.redirectUrl = this.router.url
        this.router.navigate(['/login', {'error':[error.error.msg]}])
        this.window.localStorage.clear();
        this.window.sessionStorage.clear();
        this.isLoggedIn.next(false);
        return throwError(error);
      }else if(error instanceof HttpErrorResponse && error.status === 500){
        this.notifier.error(error.error.msg);
        this.notifier.error("Server error. Please contact developer");
        return throwError(error);
      }else if (error instanceof ErrorEvent) {
    		return throwError('Unable to submit request. Please check your internet connection.');
    	} else {
    		return throwError(error);
    	}
    };
  }

  handleErrorNormally<T> (operation = 'operation', result?: T) {
    return (error: any): Observable<T> => {
      // Let the app keep running by returning an empty result.
      if(error instanceof HttpErrorResponse && error.status === 403){
        this.notifier.error("Permission denied");
        return throwError("Permission denied");
      }else if(error instanceof HttpErrorResponse && error.status === 500){
        this.notifier.error(error.error.msg);
        this.notifier.error("Server error. Please contact developer");
        return throwError(error);
      }else if (error instanceof ErrorEvent) {
        return throwError('Unable to submit request. Please check your internet connection.');
      } else {
        return throwError(error);
      }
    };
  }
}
