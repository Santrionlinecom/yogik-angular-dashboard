import { Injectable, inject } from '@angular/core';
import { Observable, interval, map, scan } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';
import { nextValue } from './mock-db';
import { Point } from './models';

/**
 * Aliran data real-time.
 * - Mode mock: RxJS `interval` meniru pesan WebSocket/SSE setiap 1,5 detik.
 * - Mode backend: `EventSource` ke `${apiUrl}/stream` (Server-Sent Events dari Flask).
 * Komponen cukup subscribe; unsubscribe = koneksi ditutup (dipakai tombol Jeda).
 */
@Injectable({ providedIn: 'root' })
export class LiveStreamService {
  private readonly auth = inject(AuthService);
  readonly intervalMs = 1500;

  stream(startValue: number): Observable<Point> {
    return environment.useMockApi ? this.simulated(startValue) : this.sse();
  }

  private simulated(startValue: number): Observable<Point> {
    return interval(this.intervalMs).pipe(
      scan((prev) => nextValue(prev), startValue),
      map((value) => ({ t: Date.now(), value })),
    );
  }

  private sse(): Observable<Point> {
    return new Observable<Point>((sub) => {
      // EventSource tidak bisa mengirim header, jadi token dikirim lewat query string.
      const url = `${environment.apiUrl}/stream?token=${encodeURIComponent(this.auth.getToken() ?? '')}`;
      const es = new EventSource(url);
      es.onmessage = (e: MessageEvent<string>) => sub.next(JSON.parse(e.data) as Point);
      es.onerror = () => sub.error(new Error('Koneksi stream terputus'));
      return () => es.close();
    });
  }
}
