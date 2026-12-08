import { Injectable } from '@angular/core';
import { CapacitorHttp, HttpHeaders, HttpOptions } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';
import { from } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  token: string = '';
  isAuthenticated: boolean = false;

  constructor() { }

  login(data: any) {
    const url = `${environment.baseUrl}/v1/login`;
    const headers: HttpHeaders = {
      'Content-Type': 'application/json'
    };
    const options: HttpOptions = {
      url: url,
      headers: headers,
      data: data,
      connectTimeout: 15000,
      readTimeout: 15000
    };
    return from(CapacitorHttp.post(options));
  }

  register(data: any, tmpToken: string) {
    const url = `${environment.baseUrl}/v1/register`;
    const headers: HttpHeaders = {
      'Authorization': `Bearer ${tmpToken}`,
      'Content-Type': 'application/json'
    };
    const options: HttpOptions = {
      url: url,
      headers: headers,
      data: data,
      connectTimeout: 15000,
      readTimeout: 15000
    };
    return from(CapacitorHttp.post(options));
  }

  async authenticated(): Promise<boolean> {
    if (this.isAuthenticated && this.token) {
      return true;
    }

    const { value } = await Preferences.get({ key: 'auth' });
    if (value) {
      try {
        const auth = JSON.parse(value);
        if (auth?.token) {
          this.token = auth.token;
          this.isAuthenticated = true;
          return true;
        }
      } catch {
        await Preferences.remove({ key: 'auth' });
      }
    }

    this.token = '';
    this.isAuthenticated = false;
    return false;
  }

  storeAuthentication(value: any) {
    Preferences.set({ key: 'auth', value: JSON.stringify(value) });
    this.isAuthenticated = true;
    this.token = value.token;
  }

  async clearAuthentication() {
    await Preferences.remove({ key: 'auth' });
    this.token = '';
    this.isAuthenticated = false;
  }

}
