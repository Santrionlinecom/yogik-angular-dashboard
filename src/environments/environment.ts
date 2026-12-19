/**
 * Konfigurasi lingkungan.
 *
 * - `apiUrl`     : alamat dasar REST API (Flask). Di demo ini '/api' dan dilayani
 *                  oleh mock interceptor di browser.
 * - `useMockApi` : true  -> request /api/... dijawab fixture lokal (tanpa server).
 *                  false -> request diteruskan ke backend Flask sungguhan di `apiUrl`,
 *                           dan grafik live memakai Server-Sent Events `${apiUrl}/stream`.
 *
 * Contoh untuk backend lokal (lihat flask_example/app.py):
 *   apiUrl: 'http://localhost:5000/api', useMockApi: false
 */
export const environment = {
  apiUrl: '/api',
  useMockApi: true,
};
