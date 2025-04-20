import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from './../../../environments/environment';
import { WebsiteTemplate } from './website-template';

import chroma from "chroma-js";

type ColorScheme = {
  primary: string;
  secondary: string;
  accent: string;
};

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

  generateTemplateFromAI(data): Observable<any> {
    return this.http.post<any>(`${this.websiteGeneratorUrl}/generate-template`, data)
    .pipe(
       catchError(this.handleError('Generate Template', null)));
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

  getGeneratedContent(siteId, templateId): Observable<any> {  
    var url=`${this.websiteGeneratorUrl}/Page?siteId=${siteId}&templateId=${templateId}`;
    
    return this.http.get<any>(url)
      .pipe(
        catchError(this.handleError('Get Businesses', null)));
  }

  updateWebsitePage(data): Observable<any> {  
    var url=`${this.websiteGeneratorUrl}/Page`;
    
    return this.http.put<any>(url, data)
      .pipe(
        catchError(this.handleError('Update web page', null)));
  }

  getBusiness(businessId): Observable<any> {  
    var url=`${this.websiteGeneratorUrl}/get-business/${businessId}`;
    
    return this.http.get<any>(url)
      .pipe(
        catchError(this.handleError('Get Businesses', null)));
  }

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

  generateColorScheme(primaryColor) {
    // Convert hex to RGB
    const hexToRgb = (hex) => {
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      return [r, g, b];
    };

    // Convert RGB to HSL (for color manipulation)
    const rgbToHsl = (r, g, b) => {
      r /= 255, g /= 255, b /= 255;
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      let h, s, l = (max + min) / 2;

      if (max === min) {
        h = s = 0; // achromatic
      } else {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
          case r: h = (g - b) / d + (g < b ? 6 : 0); break;
          case g: h = (b - r) / d + 2; break;
          case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
      }
      return [h * 360, s * 100, l * 100];
    };

    // Convert HSL back to RGB
    const hslToRgb = (h, s, l) => {
      h /= 360, s /= 100, l /= 100;
      let r, g, b;
      if (s === 0) {
        r = g = b = l; // achromatic
      } else {
        const hue2rgb = (p, q, t) => {
          if (t < 0) t += 1;
          if (t > 1) t -= 1;
          if (t < 1/6) return p + (q - p) * 6 * t;
          if (t < 1/2) return q;
          if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
          return p;
        };
        const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
        const p = 2 * l - q;
        r = hue2rgb(p, q, h + 1/3);
        g = hue2rgb(p, q, h);
        b = hue2rgb(p, q, h - 1/3);
      }
      return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
    };

    // Convert RGB to Hex
    const rgbToHex = (r, g, b) => {
      return `#${[r, g, b].map(x => x.toString(16).padStart(2, '0')).join('')}`;
    };

    // Generate analogous or complementary colors
    const [r, g, b] = hexToRgb(primaryColor);
    const [h, s, l] = rgbToHsl(r, g, b);

    // Secondary color (analogous, +30° hue)
    const secondaryH = (h + 30) % 360;
    const [sr, sg, sb] = hslToRgb(secondaryH, s, l);
    const secondaryColor = rgbToHex(sr, sg, sb);

    // Accent color (complementary, +180° hue)
    const accentH = (h + 180) % 360;
    const [ar, ag, ab] = hslToRgb(accentH, s, l);
    const accentColor = rgbToHex(ar, ag, ab);

    return {
      primary: primaryColor,
      secondary: secondaryColor,
      accent: accentColor
    };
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