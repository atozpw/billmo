import { Injectable } from '@angular/core';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class ChangePasswordService {

  constructor(private apiService: ApiService) { }

  store(data: any) {
    return this.apiService.post('/v1/change-password', data);
  }

}
