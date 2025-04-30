import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from './../../../environments/environment';

import chroma from "chroma-js";

type ColorScheme = {
  primary: string;
  secondary: string;
  accent: string;
};

@Injectable({
  providedIn: 'root'
})
export class DocumentService {

  private http = inject(HttpClient);

  constructor(
  ) {
  }

  getFieldsForDocumentType(documentType): Observable<any> {
    if(documentType){
      var url=`${environment.baseurl}/document/fields/${documentType}`;  
      return this.http.get<any>(url)
      .pipe(
        catchError(this.handleError('Get fields by document type', null)));
    }
  	return null;
  }

  generateContent(data): Observable<any> {
    var url=`${environment.baseurl}/document/content`;  
    return this.http.post<any>(url, data)
    .pipe(
      catchError(this.handleError('Get fields by document type', null)));
    return null;
  }

  generateContentByTool(data): Observable<any> {
    var url=`${environment.baseurl}/tool/generate-content`;  
    return this.http.post<any>(url, data)
    .pipe(
      catchError(this.handleError('Get fields by document type', null)));
    return null;
  }

  getToolDetails(toolId): Observable<any> {
    if(toolId){
      var url=`${environment.baseurl}/tool/${toolId}`;  
      return this.http.get<any>(url)
      .pipe(
        catchError(this.handleError('Get tool details', null)));
    }
    return null;
  }

  getToolList(): Observable<any> {
    var url=`${environment.baseurl}/tool/list`;  
    return this.http.get<any>(url)
    .pipe(
      catchError(this.handleError('Get tool list', null)));
  }

  private handleError<T> (operation = 'operation', result?: T) {
    return (error: any): Observable<T> => {
      // Let the app keep running by returning an empty result.
    	if (error instanceof ErrorEvent) {
    		return throwError('Unable to submit request. Please check your internet connection.');
    	} else {
    		return throwError(error);
    	}
    };
  }

}