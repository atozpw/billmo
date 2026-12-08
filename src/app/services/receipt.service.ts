import { Injectable } from '@angular/core';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class ReceiptService {

  constructor(private apiService: ApiService) { }

  send(data: any) {
    return this.apiService.post('/v1/receipt/whatsapp', data);
  }

}
