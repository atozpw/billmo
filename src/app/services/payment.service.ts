import { Injectable } from '@angular/core';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class PaymentService {

  constructor(private apiService: ApiService) { }

  find(id: string) {
    return this.apiService.get(`/v1/payments/${encodeURIComponent(id)}`);
  }

  store(data: any) {
    return this.apiService.post('/v1/payments', data);
  }

}
