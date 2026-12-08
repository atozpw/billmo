import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { CapacitorHttp, HttpHeaders, HttpOptions, HttpResponse } from '@capacitor/core';
import { from, Observable, tap } from 'rxjs';
import { environment } from 'src/environments/environment';
import { AuthService } from './auth.service';

export interface ApiRequestOptions {
  skipAuth?: boolean;
  token?: string;
  headers?: HttpHeaders;
  timeout?: number;
}

const DEFAULT_TIMEOUT_MS = 15000;

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  get(path: string, requestOptions?: ApiRequestOptions): Observable<HttpResponse> {
    const options = this.buildOptions(path, undefined, requestOptions);
    return this.execute(CapacitorHttp.get(options), requestOptions);
  }

  post(path: string, data: any, requestOptions?: ApiRequestOptions): Observable<HttpResponse> {
    const options = this.buildOptions(path, data, requestOptions, true);
    return this.execute(CapacitorHttp.post(options), requestOptions);
  }

  private buildOptions(
    path: string,
    data?: any,
    requestOptions?: ApiRequestOptions,
    isJsonBody: boolean = false
  ): HttpOptions {
    const headers: HttpHeaders = {
      ...(requestOptions?.headers || {})
    };

    if (isJsonBody && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }

    if (!requestOptions?.skipAuth) {
      const token = requestOptions?.token ?? this.authService.token;
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }

    const timeout = requestOptions?.timeout ?? DEFAULT_TIMEOUT_MS;
    const options: HttpOptions = {
      url: `${environment.baseUrl}${path}`,
      headers: headers,
      connectTimeout: timeout,
      readTimeout: timeout
    };

    if (data !== undefined) {
      options.data = data;
    }

    return options;
  }

  private execute(
    request$: Promise<HttpResponse>,
    requestOptions?: ApiRequestOptions
  ): Observable<HttpResponse> {
    return from(request$).pipe(
      tap((response) => {
        if (!requestOptions?.skipAuth && response.status === 401) {
          this.handleUnauthorized();
        }
      })
    );
  }

  private async handleUnauthorized() {
    if (this.authService.isAuthenticated || this.authService.token) {
      await this.authService.clearAuthentication();
    }
    if (this.router.url !== '/login') {
      this.router.navigate(['/login']);
    }
  }

}
