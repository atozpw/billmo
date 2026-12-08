import { Injectable } from '@angular/core';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class ReportService {

  constructor(private apiService: ApiService) { }

  all(date: string) {
    return this.apiService.get(`/v1/reports?date=${encodeURIComponent(date)}`);
  }

}
