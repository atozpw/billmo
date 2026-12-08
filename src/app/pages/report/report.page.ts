import { Component, OnInit } from '@angular/core';
import { CommonModule, formatNumber, formatDate } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import {
  calendarOutline,
  documentTextOutline,
  funnelOutline,
  receiptOutline,
  timeOutline
} from 'ionicons/icons';
import { ReportService } from 'src/app/services/report.service';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonMenuButton,
  IonInput,
  IonList,
  IonItem,
  IonButton,
  IonIcon,
  IonLabel,
  IonRefresher,
  IonRefresherContent,
  IonSkeletonText
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-report',
  templateUrl: './report.page.html',
  styleUrls: ['./report.page.scss'],
  standalone: true,
  imports: [
    IonSkeletonText,
    IonRefresherContent,
    IonRefresher,
    IonIcon,
    IonLabel,
    IonInput,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonMenuButton,
    IonList,
    IonItem,
    IonButton,
    CommonModule,
    FormsModule
  ]
})
export class ReportPage implements OnInit {

  reports: any[] = [];

  fullDate: string = '';
  formattedDateLabel: string = '';
  trxTotalAmount: number = 0;

  isLoading: boolean = false;

  constructor(
    private router: Router,
    private reportService: ReportService,
  ) {
    addIcons({
      calendarOutline,
      documentTextOutline,
      funnelOutline,
      receiptOutline,
      timeOutline
    });
  }

  ngOnInit() {
    const date = new Date();
    this.fullDate = formatDate(date, 'yyyy-MM-dd', 'en-US');
    this.updateDateLabel();
    this.getReports();
  }

  updateDateLabel() {
    if (!this.fullDate) {
      this.formattedDateLabel = '';
      return;
    }

    const parts = this.fullDate.split('-').map((p) => parseInt(p, 10));
    if (parts.length === 3 && !parts.some(isNaN)) {
      const parsed = new Date(parts[0], parts[1] - 1, parts[2]);
      this.formattedDateLabel = new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }).format(parsed);
    } else {
      this.formattedDateLabel = this.fullDate;
    }
  }

  getReports(event?: any) {
    this.updateDateLabel();

    if (!event) {
      this.isLoading = true;
    }

    this.reportService.all(this.fullDate)
      .subscribe({
        next: (response) => {
          const data = Array.isArray(response.data?.data) ? response.data.data : [];
          this.reports = data;
          this.calculateTotalAmount(data);
          this.isLoading = false;
          event?.target?.complete();
        },
        error: () => {
          this.reports = [];
          this.trxTotalAmount = 0;
          this.isLoading = false;
          event?.target?.complete();
        }
      });
  }

  handleRefresh(event: any) {
    this.getReports(event);
  }

  calculateTotalAmount(data: any[]) {
    let sum = 0;
    for (let i = 0; i < data.length; i++) {
      if (data[i]) {
        sum += parseInt(data[i].trxTotal || '0', 10);
      }
    }
    this.trxTotalAmount = sum;
  }

  openPaymentSuccess(id: string) {
    this.router.navigate(['/payment-success', id]);
  }

  trackItems(index: number, itemObject: any) {
    return itemObject.id;
  }

  formatNumber(value: number): string {
    return formatNumber(value, 'en-US');
  }

  formatNumberFromString(value: string): string {
    return formatNumber(parseInt(value || '0', 10), 'en-US');
  }

}
