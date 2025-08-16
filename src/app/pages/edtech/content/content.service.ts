// subject.service.ts
import { Injectable } from '@angular/core';
import { environment } from './../../../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { retry, catchError } from 'rxjs/operators';
import { BehaviorSubject } from 'rxjs';
import {Content, ContentNode} from './content';

@Injectable({ providedIn: 'root' })
export class ContentService {
  private baseUrl = environment.baseurl+'/content';

  constructor(private http: HttpClient) {}

  getContentTree(topicLevelId: string): Observable<Content[]> {
    return this.http.get<any>(`${this.baseUrl}/content-tree/${topicLevelId}`);
  }

  get(topicLevelId: string): Observable<Content[]> {
    return this.http.get<Content[]>(`${this.baseUrl}/${topicLevelId}`);
  }

  create(topicLevelId: string, content: Content): Observable<Content> {
    return this.http.post<Content>(`${environment.baseurl}/topicLevel/${topicLevelId}/content`, content);
  }

  update(id: string, content: Content): Observable<any> {
    return this.http.put(`${this.baseUrl}/${id}`, content);
  }

  delete(id: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }
}
