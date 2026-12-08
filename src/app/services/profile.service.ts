import { Injectable } from '@angular/core';
import { HttpResponse } from '@capacitor/core';
import { catchError, Observable, shareReplay, tap, throwError } from 'rxjs';
import { ApiService } from './api.service';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class ProfileService {

  private cachedProfile$?: Observable<HttpResponse>;
  private cachedToken: string = '';

  constructor(
    private apiService: ApiService,
    private authService: AuthService
  ) { }

  get(forceRefresh: boolean = false): Observable<HttpResponse> {
    const currentToken = this.authService.token;

    if (forceRefresh || !this.cachedProfile$ || this.cachedToken !== currentToken) {
      this.cachedToken = currentToken;
      this.cachedProfile$ = this.apiService.get('/v1/profile').pipe(
        tap((response) => {
          if (response.status !== 200) {
            this.clearCache();
          }
        }),
        catchError((error) => {
          this.clearCache();
          return throwError(() => error);
        }),
        shareReplay({ bufferSize: 1, refCount: false })
      );
    }

    return this.cachedProfile$;
  }

  clearCache() {
    this.cachedProfile$ = undefined;
    this.cachedToken = '';
  }

}
