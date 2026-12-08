import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Clipboard } from '@capacitor/clipboard';
import { Customer } from 'src/app/interfaces/customer';
import { Bill } from 'src/app/interfaces/bill';
import { ActivatedRoute, Router } from '@angular/router';
import { CustomerService } from 'src/app/services/customer.service';
import { BillService } from 'src/app/services/bill.service';
import { FormatCurrencyPipe } from 'src/app/pipes/format-currency.pipe';
import { BillDetailComponent } from 'src/app/components/bill-detail/bill-detail.component';
import {
  IonContent,
  IonHeader,
  IonFooter,
  IonTitle,
  IonToolbar,
  IonBackButton,
  IonButtons,
  IonButton,
  IonItem,
  IonLabel,
  IonList,
  IonIcon,
  IonRefresher,
  IonRefresherContent,
  IonSkeletonText,
  ModalController,
  ToastController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  checkmarkCircleOutline,
  copyOutline,
  locationOutline,
  personOutline,
  pricetagOutline,
  receiptOutline,
  walletOutline
} from 'ionicons/icons';

@Component({
  selector: 'app-customer-detail',
  templateUrl: './customer-detail.page.html',
  styleUrls: ['./customer-detail.page.scss'],
  standalone: true,
  imports: [
    FormatCurrencyPipe,
    IonSkeletonText,
    IonRefresherContent,
    IonRefresher,
    IonFooter,
    IonButton,
    IonList,
    IonLabel,
    IonItem,
    IonButtons,
    IonBackButton,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonIcon,
    CommonModule,
    FormsModule
  ]
})
export class CustomerDetailPage implements OnInit {

  customer?: Customer;
  bills: Bill[] = [];

  customerId: string;
  billAmount: number = 0;

  isLoadingCustomer: boolean = false;
  isLoadingBills: boolean = false;

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private customerService: CustomerService,
    private modalCtrl: ModalController,
    private toastCtrl: ToastController,
    private billService: BillService
  ) {
    addIcons({
      checkmarkCircleOutline,
      copyOutline,
      locationOutline,
      personOutline,
      pricetagOutline,
      receiptOutline,
      walletOutline
    });

    this.customerId = this.activatedRoute.snapshot.paramMap.get('id') || '';
  }

  ngOnInit() {
    this.getCustomer();
    this.getBills();
  }

  getCustomer(event?: any) {
    if (!event) {
      this.isLoadingCustomer = true;
    }

    this.customerService.find(this.customerId)
      .subscribe({
        next: (response) => {
          this.customer = response.data.data;
          this.isLoadingCustomer = false;
          this.completeRefresh(event);
        },
        error: () => {
          this.isLoadingCustomer = false;
          this.completeRefresh(event);
        }
      });
  }

  getBills(event?: any) {
    if (!event) {
      this.isLoadingBills = true;
    }

    this.billService.all(this.customerId)
      .subscribe({
        next: (response) => {
          const data = Array.isArray(response.data?.data) ? response.data.data : [];
          this.bills = data;
          this.calculateBillAmount(data);
          this.isLoadingBills = false;
          this.completeRefresh(event);
        },
        error: () => {
          this.isLoadingBills = false;
          this.completeRefresh(event);
        }
      });
  }

  handleRefresh(event: any) {
    this.getCustomer(event);
    this.getBills(event);
  }

  completeRefresh(event?: any) {
    if (event && !this.isLoadingCustomer && !this.isLoadingBills) {
      event.target.complete();
    }
  }

  calculateBillAmount(data: Bill[]) {
    let sum = 0;
    for (let i = 0; i < data.length; i++) {
      sum += parseInt(data[i].total || '0', 10);
    }
    this.billAmount = sum;
  }

  isStatusActive(status?: string): boolean {
    return (status || '').toLowerCase() === 'aktif';
  }

  trackItems(index: number, itemObject: any) {
    return itemObject.id;
  }

  async openModal(billId: string) {
    const modal = await this.modalCtrl.create({
      component: BillDetailComponent,
      componentProps: {
        billId: billId
      },
      breakpoints: [0, 0.75, 0.9],
      initialBreakpoint: 0.75
    });
    await modal.present();
  }

  goToPayment() {
    this.router.navigate(['/payment', this.customerId]);
  }

  async copyCustomerId() {
    await Clipboard.write({
      string: this.customerId
    });

    const toast = await this.toastCtrl.create({
      message: 'Nomor Pelanggan telah disalin',
      duration: 2000,
      position: 'bottom',
    });
    await toast.present();
  }

}
