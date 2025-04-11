import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from './../../../environments/environment';
import { WebsiteTemplate } from './website-template';

@Injectable({
  providedIn: 'root'
})
export class WebsiteGeneratorService {
  websiteGeneratorUrl: string;

  private http = inject(HttpClient);

  constructor(
  ) {
    this.websiteGeneratorUrl = environment.baseurl+'/website';
  }

  getTemplate(templateId=undefined, limit=10, offset=0): Observable<any> {
    if(templateId){
      var url=`${this.websiteGeneratorUrl}/getTemplate/${templateId}`;  
    }else{
      var url=`${this.websiteGeneratorUrl}/getTemplateList`;
    }
  	return this.http.get<any>(url)
  		.pipe(
  			catchError(this.handleError('Get Website Template', null)));
  }

  listTemplates(limit=10, offset=0): Observable<any> {  
    var url=`${this.websiteGeneratorUrl}/getTemplateList`;
    
    return this.http.get<any>(url)
      .pipe(
        catchError(this.handleError('Get Website Template', null)));
  }

  registerTemplate(template): Observable<any> {
    if(!template.id){
      return this.http.post<any>(`${this.websiteGeneratorUrl}/register-template`, template)
      .pipe(
         catchError(this.handleError('Add Template', null)));
    }else{
      return this.updateTemplate(template);
    }
    
  }

  updateTemplate(template): Observable<WebsiteTemplate> {
    return this.http.put<WebsiteTemplate>(`${this.websiteGeneratorUrl}/update-template`, template)
      .pipe(
        catchError(this.handleError('Update Template', null))
      )
  }

  deleteTemplate(templateId): Observable<any> {
     return this.http.delete<any>(this.websiteGeneratorUrl +'/delete-template/'+ templateId)
    .pipe(
       catchError(this.handleError('Delete Template', null)));
  }

  /*generateWebsite(payload): Observable<any> {
    return this.http.post<any>(`${this.websiteGeneratorUrl}/generate-site-from-template`, payload)
    .pipe(
       catchError(this.handleError('Generate Website', null)));
  }*/

  getBusinesses(): Observable<any> {  
    var url=`${this.websiteGeneratorUrl}/list-business`;
    
    return this.http.get<any>(url)
      .pipe(
        catchError(this.handleError('Get Businesses', null)));
  }

  createBusiness(data): Observable<any> {  
    var url=`${this.websiteGeneratorUrl}/create-business`;
    
    return this.http.post<any>(url, data)
      .pipe(
        catchError(this.handleError('Create Businesses', null)));
  }

  generateWebsite(data: any): Observable<any> {
    return this.http.post(`${this.websiteGeneratorUrl}/generate-site-from-template`, data);
  }

  getThemes(): Observable<any> {
    return this.http.get(`${this.websiteGeneratorUrl}/themes`);
  }

  generateWebsiteContent(data: any): Observable<any> {
    return this.http.post(`${this.websiteGeneratorUrl}/generateContent`, data);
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
