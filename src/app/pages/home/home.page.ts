import { Component, OnInit } from '@angular/core';
import { CommonModule, formatDate, formatNumber } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import {
  calendarOutline,
  cashOutline,
  documentTextOutline,
  peopleOutline,
  receiptOutline,
  refreshOutline,
  timeOutline,
  walletOutline
} from 'ionicons/icons';
import { ReportService } from 'src/app/services/report.service';
import { ProfileService } from 'src/app/services/profile.service';
import { environment } from 'src/environments/environment';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonMenuButton,
  IonButton,
  IonIcon,
  IonList,
  IonItem,
  IonLabel,
  IonRefresher,
  IonRefresherContent,
  IonSkeletonText
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: true,
  imports: [
    IonSkeletonText,
    IonRefresherContent,
    IonRefresher,
    IonLabel,
    IonItem,
    IonList,
    IonIcon,
    IonButton,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonMenuButton,
    CommonModule,
    FormsModule
  ]
})
export class HomePage implements OnInit {

  clientName: string = environment.clientName;
  profile?: any;

  fullDate: string = '';
  todayLabel: string = '';

  reports: any[] = [];
  recentReports: any[] = [];
  totalTransactions: number = 0;
  trxTotalAmount: number = 0;
  isLoading: boolean = false;

  constructor(
    private router: Router,
    private reportService: ReportService,
    private profileService: ProfileService
  ) {
    addIcons({
      calendarOutline,
      cashOutline,
      documentTextOutline,
      peopleOutline,
      receiptOutline,
      refreshOutline,
      timeOutline,
      walletOutline
    });
  }

  ngOnInit() {
    this.initDate();
    this.getProfile();
  }

  ionViewWillEnter() {
    this.initDate();
    this.getTodayReports();
  }

  initDate() {
    const today = new Date();
    this.fullDate = formatDate(today, 'yyyy-MM-dd', 'en-US');
    this.todayLabel = new Intl.DateTimeFormat('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(today);
  }

  getProfile() {
    this.profileService.get()
      .subscribe({
        next: (response) => {
          if (response.status == 200) {
            this.profile = response.data.data;
          }
        }
      });
  }

  getTodayReports(event?: any) {
    if (!event) {
      this.isLoading = true;
    }

    this.reportService.all(this.fullDate)
      .subscribe({
        next: (response) => {
          const data = Array.isArray(response.data?.data) ? response.data.data : [];
          this.reports = data;
          this.recentReports = data.slice(0, 5);
          this.totalTransactions = data.length;
          this.calculateTotalAmount(data);
          this.isLoading = false;
          event?.target?.complete();
        },
        error: () => {
          this.isLoading = false;
          event?.target?.complete();
        }
      });
  }

  handleRefresh(event: any) {
    this.initDate();
    this.getTodayReports(event);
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

  navigateTo(path: string) {
    this.router.navigate([path]);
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
