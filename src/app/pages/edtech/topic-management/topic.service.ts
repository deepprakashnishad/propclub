// subject.service.ts
import { Injectable } from '@angular/core';
import { environment } from './../../../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { retry, catchError } from 'rxjs/operators';
import { BehaviorSubject } from 'rxjs';

export class Topic {
  id?: string;
  name: string;
  description?: string;
  type: string;
  assets: any;
}

@Injectable({ providedIn: 'root' })
export class TopicService {
  private baseUrl = environment.baseurl+'/topic';

  constructor(private http: HttpClient) {}

  getAll(subjectId: string): Observable<Topic[]> {
    return this.http.get<Topic[]>(`${environment.baseurl}/subject/${subjectId}/topics`);
  }

  get(topicId: string): Observable<Topic[]> {
    return this.http.get<Topic[]>(`${this.baseUrl}/${topicId}`);
  }

  create(subjectId: string, topic: Topic): Observable<Topic> {
    return this.http.post<Topic>(`${environment.baseurl}/subject/${subjectId}/topic`, topic);
  }

  update(id: string, topic: Topic): Observable<any> {
    return this.http.put(`${this.baseUrl}/${id}`, topic);
  }

  delete(id: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }

  generateTopics(subjectId: string): Observable<any>{
    return this.http.get(`${this.baseUrl}/generateTopics?subjectId=${subjectId}`);
  }
}
