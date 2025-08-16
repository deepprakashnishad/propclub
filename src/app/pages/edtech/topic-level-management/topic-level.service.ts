import { Injectable } from '@angular/core';
import { environment } from './../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export class TopicLevel {
  id?: string;
  level: number;
  learningObjectives?: string;
  expectedProficiency?: number;
  estimatedStudyTimeMin?: number;
  isOptional?: boolean;
  label: string;
  assets: { imgs: any[]; vids: any[]; pdfs: any[] } = { imgs: [], vids: [], pdfs: [] };
}

@Injectable({ providedIn: 'root' })
export class TopicLevelService {
  private baseUrl = `${environment.baseurl}/topiclevel`;

  constructor(private http: HttpClient) {}

  getAll(topicId: string): Observable<TopicLevel[]> {
    return this.http.get<TopicLevel[]>(`${environment.baseurl}/topic/${topicId}/topicLevels`);
  }

  get(id: string): Observable<TopicLevel> {
    return this.http.get<TopicLevel>(`${this.baseUrl}/${id}`);
  }

  create(topicId: string, data: TopicLevel): Observable<TopicLevel> {
    data['topic'] = topicId;
    return this.http.post<TopicLevel>(this.baseUrl, data);
  }

  update(id: string, data: TopicLevel): Observable<any> {
    return this.http.put(`${this.baseUrl}/${id}`, data);
  }

  delete(id: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }
}
