import { Injectable } from '@angular/core';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class CustomerService {

  constructor(private apiService: ApiService) { }

  all(search: string) {
    return this.apiService.get(`/v1/customers?search=${encodeURIComponent(search)}`);
  }

  find(id: string) {
    return this.apiService.get(`/v1/customers/${encodeURIComponent(id)}`);
  }

}
