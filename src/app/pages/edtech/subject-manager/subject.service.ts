// subject.service.ts
import { Injectable } from '@angular/core';
import { environment } from './../../../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { retry, catchError } from 'rxjs/operators';
import { BehaviorSubject } from 'rxjs';

export interface SubjectModel {
  id?: string;
  name: string;
  description?: string;
  type: string;
  assets: any;
}

@Injectable({ providedIn: 'root' })
export class SubjectService {
  private baseUrl = environment.baseurl+'/subject';

  constructor(private http: HttpClient) {}

  getAll(): Observable<SubjectModel[]> {
    return this.http.get<SubjectModel[]>(this.baseUrl);
  }

  get(subjectId: string): Observable<SubjectModel> {
    return this.http.get<SubjectModel>(`${this.baseUrl}/${subjectId}`);
  }

  create(subject: SubjectModel): Observable<SubjectModel> {
    return this.http.post<SubjectModel>(this.baseUrl, subject);
  }

  update(id: string, subject: SubjectModel): Observable<any> {
    return this.http.put(`${this.baseUrl}/${id}`, subject);
  }

  delete(id: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }
}
