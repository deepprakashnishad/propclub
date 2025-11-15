// src/app/editor/content.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ContentService {
  private base = '/api/content'; // adapt to your Sails endpoint

  constructor(private http: HttpClient) {}

  saveDraft(payload: any): Observable<any> {
    // POST to your Sails create or update endpoint
    return this.http.post(`${this.base}/saveDraft`, payload);
  }

  loadDraft(id: string): Observable<any> {
    return this.http.get(`${this.base}/draft/${id}`);
  }

  publish(payload: any): Observable<any> {
    return this.http.post(`${this.base}/publish`, payload);
  }
}
