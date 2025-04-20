import { Injectable, Inject, inject } from '@angular/core';
import { environment } from './../../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { retry, catchError } from 'rxjs/operators';
import { BehaviorSubject } from 'rxjs';
import { IsBackgroundRequestHeader } from '../../my-constants';
import { NotifierService } from '../../services/notifier.service';
import {Property} from './property';

@Injectable({
  providedIn: 'root'
})
export class PropertyService {

  private propertyUrl:string = environment.baseurl+'/RealEstate';;

  constructor(
    private http: HttpClient,
    private notifier: NotifierService
  ){

  }

  get(limit, offset): Observable<Array<Property>> {
  	return this.http.get<Property>(this.propertyUrl)
  		.pipe(
  			catchError(this.handleError('Get Properties', null)));
  }

  /*getProperties(offset, limit, searchStr:string='') {
    return this.http.get<Property>(`${this.propertyUrl}/query?q=${searchStr}&limit=${limit}&offset=${offset}`)
      .pipe(
        catchError(this.handleError('Get Properties with query string', null)));
  }*/

  getProperties(
    page: number,
    limit: number,
    searchTerm?: string,
    type?: string,
    minPrice?: number,
    maxPrice?: number
  ): Observable<Property[]> {
    let params: any = {
      page,
      limit,
      ...(searchTerm && { search: searchTerm }),
      ...(type && { type }),
      ...(minPrice != null && { minPrice }),
      ...(maxPrice != null && { maxPrice })
    };

    return this.http.get<Property[]>(`${this.propertyUrl}/searchProperties`, { params });
  }


  getTotalProperties() {
    return this.http.get<Property>(`${this.propertyUrl}/getTotalProperties`)
      .pipe(
        catchError(this.handleError('Get Total Property Count', null)));
  }

  getPropertyById(propertyId){
    return this.http.get<Property>(`${this.propertyUrl}?id=${propertyId}`)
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

  add(property): Observable<any> {
    return this.http.post<any>(this.propertyUrl, property)
    .pipe(
       catchError(this.handleError('Add Property', null)));
  }

  update(property): Observable<any> {
    return this.http.put<any>(this.propertyUrl, property)
      .pipe(
        catchError(this.handleError('Update Property', null))
      )
  }

  delete(propertyId): Observable<any> {
     return this.http.delete<any>(this.propertyUrl +'/'+ propertyId)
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