import { Injectable } from '@angular/core';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class BillService {

  constructor(private apiService: ApiService) { }

  all(id: string) {
    return this.apiService.get(`/v1/customers/${encodeURIComponent(id)}/bills`);
  }

  find(id: string) {
    return this.apiService.get(`/v1/bills/${encodeURIComponent(id)}`);
  }

}
