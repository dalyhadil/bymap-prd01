import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private readonly apiUrl = 'http://localhost:5000/api';
  private token = '';

  constructor(private http: HttpClient) {}

  login(email: string, password: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/auth/login`, { email, password });
  }

  setToken(token: string): void {
    this.token = token;
  }

  private getHeaders(): HttpHeaders {
    return new HttpHeaders({ Authorization: `Bearer ${this.token}` });
  }

  getReports(filters: any = {}): Observable<any> {
    let params = new HttpParams();
    Object.keys(filters).forEach(key => {
      if (filters[key]) params = params.set(key, filters[key]);
    });
    return this.http.get<any>(`${this.apiUrl}/reports`, {
      headers: this.getHeaders(),
      params
    });
  }

  getReport(id: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/reports/${id}`, {
      headers: this.getHeaders()
    });
  }

  makeDecision(id: string, decision: string, reason: string): Observable<any> {
    return this.http.patch<any>(
      `${this.apiUrl}/moderation/${id}/decision`,
      { decision, reason },
      { headers: this.getHeaders() }
    );
  }

  getAuditLogs(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/audit-logs`, {
      headers: this.getHeaders()
    });
  }

  getStats(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/stats`, {
      headers: this.getHeaders()
    });
  }
}
