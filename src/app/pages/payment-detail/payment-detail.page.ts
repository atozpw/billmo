import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule, formatDate, formatNumber } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CustomerService } from 'src/app/services/customer.service';
import { BillService } from 'src/app/services/bill.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Customer } from 'src/app/interfaces/customer';
import { Bill } from 'src/app/interfaces/bill';
import { PaymentService } from 'src/app/services/payment.service';
import { addIcons } from 'ionicons';
import {
  checkmarkCircleOutline,
  closeOutline,
  locationOutline,
  personOutline,
  pricetagOutline,
  walletOutline
} from 'ionicons/icons';
import {
  IonContent,
  IonHeader,
  IonFooter,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonBackButton,
  IonList,
  IonItem,
  IonCheckbox,
  IonLabel,
  IonButton,
  IonIcon,
  IonModal,
  IonSkeletonText,
  LoadingController,
  ToastController
} from '@ionic/angular/standalone';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-payment-detail',
  templateUrl: './payment-detail.page.html',
  styleUrls: ['./payment-detail.page.scss'],
  standalone: true,
  imports: [
    IonSkeletonText,
    IonIcon,
    IonFooter,
    IonModal,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonBackButton,
    IonList,
    IonItem,
    IonCheckbox,
    IonLabel,
    CommonModule,
    FormsModule,
  ]
})
export class PaymentDetailPage implements OnInit {

  @ViewChild('modal') modal?: IonModal;

  customer?: Customer;
  bills?: Bill[];

  customerId: string = '';
  paymentId: string = '';
  billChecked: boolean[] = [];
  selectedBillCount: number = 0;
  billTotal: number = 0;
  paymentTotal: number = 0;

  loading: any;
  isSubmitting: boolean = false;

  clientFee: number = 0;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController,
    private customerService: CustomerService,
    private billService: BillService,
    private paymentService: PaymentService
  ) {
    addIcons({
      checkmarkCircleOutline,
      closeOutline,
      locationOutline,
      personOutline,
      pricetagOutline,
      walletOutline
    });
    this.customerId = this.route.snapshot.paramMap.get('id') || '000000';
  }

  get isAllSelected(): boolean {
    if (!this.bills || this.bills.length === 0) {
      return false;
    }
    return this.selectedBillCount === this.bills.length;
  }

  ngOnInit(): void {
    this.getPaymentId();
    this.getCustomer();
    this.getBills();
    this.getEnvironment();
  }

  getEnvironment(): void {
    this.clientFee = environment.clientFee;
  }

  getCustomer(): void {
    this.customerService.find(this.customerId)
      .subscribe((customer) => {
        this.customer = customer.data.data;
      });
  }

  getBills(): void {
    this.billService.all(this.customerId)
      .subscribe((bills) => {
        this.bills = Array.isArray(bills.data?.data) ? bills.data.data : [];
      });
  }

  getPaymentId() {
    let prefix = formatDate(Date.now(), 'yyMMddHHmmss', 'en-US').toString();
    let mathRandom = Math.random().toString();
    let randomId = mathRandom.substring(mathRandom.length - 4);
    this.paymentId = prefix + randomId;
  }

  async openConfirmModal() {
    await this.modal?.present();
  }

  async closeConfirmModal() {
    await this.modal?.dismiss();
  }

  async storePayment() {
    if (this.isSubmitting) {
      return;
    }

    let paymentBills = [];

    this.isSubmitting = true;
    await this.showLoading();

    for (let i = 0; i < this.billChecked.length; i++) {
      if (this.billChecked[i]) {
        paymentBills.push({
          id: this.bills?.[i].id,
          amount: this.bills?.[i].total
        });
      }
    }

    let data = {
      id: this.paymentId,
      amount: this.billTotal.toString(),
      fee: this.clientFee.toString(),
      total: this.paymentTotal.toString(),
      bills: paymentBills
    };

    this.paymentService.store(data)
      .subscribe({
        next: async (response) => {
          await this.hideLoading();
          this.isSubmitting = false;
          if (response.status == 200) {
            await this.modal?.dismiss();
            this.router.navigate(['/payment-success', this.paymentId]);
          } else {
            await this.presentToast(response.data?.responseMessage || 'Pembayaran gagal diproses.');
          }
        },
        error: async () => {
          await this.hideLoading();
          this.isSubmitting = false;
          await this.presentToast('Terjadi kesalahan. Silakan coba lagi.');
        }
      });
  }

  toggleSelectAll() {
    if (!this.bills || this.bills.length === 0) {
      return;
    }

    const selectAll = !this.isAllSelected;
    for (let i = 0; i < this.bills.length; i++) {
      this.billChecked[i] = selectAll;
    }
    this.sumPaymentTotal();
  }

  changeChecked(index: number) {
    if (this.billChecked[index]) {
      for (let i = 0; i < index; i++) {
        this.billChecked[i] = true;
      }
    } else {
      const length = this.bills?.length || 0;
      for (let i = index; i < length; i++) {
        this.billChecked[i] = false;
      }
    }
    this.sumPaymentTotal();
  }

  sumPaymentTotal() {
    let sum = 0;
    let count = 0;
    for (let i = 0; i < this.billChecked.length; i++) {
      if (this.billChecked[i]) {
        sum += parseInt(this.bills?.[i].total || '0', 10);
        count++;
      }
    }
    this.selectedBillCount = count;
    this.billTotal = sum;
    this.paymentTotal = sum + this.clientFee;
  }

  isStatusActive(status?: string): boolean {
    return (status || '').toLowerCase() === 'aktif';
  }

  formatNumber(value: number): string {
    return formatNumber(value, 'en-US');
  }

  formatNumberFromString(value: string): string {
    return formatNumber(parseInt(value || '0', 10), 'en-US');
  }

  trackItems(index: number, itemObject: any) {
    return itemObject.id;
  }

  async presentToast(message: string) {
    const toast = await this.toastCtrl.create({
      message: message,
      duration: 3000,
      position: 'top'
    });
    await toast.present();
  }

  async showLoading() {
    this.loading = await this.loadingCtrl.create({
      mode: 'ios'
    });
    await this.loading.present();
  }

  async hideLoading() {
    if (this.loading) {
      await this.loading.dismiss();
      this.loading = undefined;
    }
  }

}
