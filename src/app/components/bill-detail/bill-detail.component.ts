import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { addIcons } from 'ionicons';
import { closeOutline } from 'ionicons/icons';
import {
  IonContent,
  IonButton,
  IonIcon,
  IonSkeletonText,
  ModalController
} from '@ionic/angular/standalone';
import { BillService } from 'src/app/services/bill.service';
import { FormatCurrencyPipe } from 'src/app/pipes/format-currency.pipe';

export interface BillDetail {
  id: string;
  period: string;
  lastWm: string;
  currentWm: string;
  waterUsage: string;
  amount: string;
  adminFee: string;
  meterCost: string;
  additionalAmount: string;
  total: string;
}

@Component({
  selector: 'app-bill-detail',
  templateUrl: './bill-detail.component.html',
  styleUrls: ['./bill-detail.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormatCurrencyPipe,
    IonContent,
    IonButton,
    IonIcon,
    IonSkeletonText
  ]
})
export class BillDetailComponent implements OnInit {

  @Input() billId: string = '';

  bill?: BillDetail;
  isLoading: boolean = false;

  constructor(
    private modalCtrl: ModalController,
    private billService: BillService
  ) {
    addIcons({ closeOutline });
  }

  ngOnInit() {
    this.getBillDetail();
  }

  getBillDetail() {
    if (!this.billId) {
      return;
    }

    this.isLoading = true;
    this.billService.find(this.billId)
      .subscribe({
        next: (response) => {
          if (response.status == 200) {
            this.bill = response.data.data;
          }
          this.isLoading = false;
        },
        error: () => {
          this.isLoading = false;
        }
      });
  }

  cancel() {
    return this.modalCtrl.dismiss(null, 'cancel');
  }

}
