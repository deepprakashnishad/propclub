// src/app/editor/ai.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AiService {
  private base = '/api/ai'; // change to your backend ai controller route

  constructor(private http: HttpClient) {}

  refineText(body: { html: string; level: number }): Observable<any> {
    return this.http.post(`${this.base}/refine`, body);
  }

  generateExamples(body: { contentJson: any; level: number }): Observable<any> {
    return this.http.post(`${this.base}/generateExamples`, body);
  }

  generateImagePrompts(body: { stage2Output: any; level: number }): Observable<any> {
    return this.http.post(`${this.base}/generateImagePrompts`, body);
  }
}
