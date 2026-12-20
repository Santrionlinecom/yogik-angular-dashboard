import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ListResponse, MetricsResponse, Role, Shipment, StockItem, User } from './models';

/** Satu-satunya tempat yang tahu alamat endpoint REST. */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  metrics(): Observable<MetricsResponse> {
    return this.http.get<MetricsResponse>(`${this.base}/metrics`);
  }

  shipments(): Observable<ListResponse<Shipment>> {
    return this.http.get<ListResponse<Shipment>>(`${this.base}/shipments`);
  }

  stock(): Observable<ListResponse<StockItem>> {
    return this.http.get<ListResponse<StockItem>>(`${this.base}/stock`);
  }

  users(): Observable<ListResponse<User>> {
    return this.http.get<ListResponse<User>>(`${this.base}/users`);
  }

  createUser(body: { name: string; email: string; role: Role }): Observable<User> {
    return this.http.post<User>(`${this.base}/users`, body);
  }

  updateUser(id: number, patch: Partial<Pick<User, 'role' | 'active'>>): Observable<User> {
    return this.http.patch<User>(`${this.base}/users/${id}`, patch);
  }

  resetUsers(): Observable<ListResponse<User>> {
    return this.http.post<ListResponse<User>>(`${this.base}/users/reset`, {});
  }
}
