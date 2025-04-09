import { Injectable, Inject, inject } from '@angular/core';
import { environment } from './../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { retry, catchError } from 'rxjs/operators';
import { NotifierService } from './notifier.service';
import { BehaviorSubject } from 'rxjs';
import { IsBackgroundRequestHeader } from '../my-constants';

@Injectable({
  providedIn: 'root'
})
export class PropertyService {

  private propertyUrl:string;

  private notifier = inject(NotifierService);

  get(limit, offset): Observable<Array<Property>> {
  	return this.http.get<Property>(this.propertyUrl)
  		.pipe(
  			catchError(this.handleError('Get Properties', null)));
  }

  getProperties(limit, offset, searchStr:string='') {
    return this.http.get<Property>(`${this.propertyUrl}/query?q=${searchStr}&limit=${limit}&offset=${offset}`)
      .pipe(
        catchError(this.handleError('Get Properties with query string', null)));
  }

  getTotalProperties() {
    return this.http.get<Property>(`${this.propertyUrl}/getTotalProperties`)
      .pipe(
        catchError(this.handleError('Get Total Property Count', null)));
  }

  /*fetchFilteredPersonList(strQuery: any, limit: number, offset: number, propertyType="cs"): Observable<Array<Property>> {
    var mUrl = `${this.PersonUrl}/get?strQuery=${strQuery}&limit=${limit}&offset=${offset}`;  
    if(personType==="referrer"){
      mUrl = `${this.PersonUrl}/getReferrer?strQuery=${strQuery}&limit=${limit}&offset=${offset}`;  
    }
    
  	return this.http.get<Person>(mUrl)
  		.pipe(
  			catchError(this.handleError('Get Token', null)));
  }*/

  add(property): Observable<Property> {
    return this.http.post<Property>(this.propertyUrl, property)
    .pipe(
       catchError(this.handleError('Add Property', null)));
  }

  update(property): Observable<Property> {
    return this.http.put<Property>(this.propertyUrl, property)
      .pipe(
        catchError(this.handleError('Update Property', null))
      )
  }

  delete(propertyId): Observable<Property> {
     return this.http.delete<Property>(this.propertyUrl +'/'+ propertyId)
    .pipe(
       catchError(this.handleError('Delete Property', null)));
  }

  private handleError<T> (operation = 'operation', result?: T) {
    return (error: any): Observable<T> => {
      // Let the app keep running by returning an empty result.
    	if (error instanceof ErrorEvent) {
    		return throwError('Unable to submit request. Please check your internet connection.');
    	} else {
        if(error['msg']){
          this.notifier.error(error['msg']);
        }else if(error['error'] && error['error']['msg']){
          this.notifier.error(error['error']['msg']);
        }
    		return throwError(error);
    	}
    };
  }

}