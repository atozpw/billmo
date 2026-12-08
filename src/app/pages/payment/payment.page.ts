import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Clipboard } from '@capacitor/clipboard';
import { Preferences } from '@capacitor/preferences';
import { addIcons } from 'ionicons';
import {
  chevronForwardOutline,
  clipboardOutline,
  keypadOutline,
  peopleOutline,
  searchOutline,
  timeOutline,
  trashOutline,
  walletOutline
} from 'ionicons/icons';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonMenuButton,
  IonInput,
  IonButton,
  IonIcon
} from '@ionic/angular/standalone';

const RECENT_PAYMENT_CUSTOMERS_KEY = 'recentPaymentCustomers';
const MAX_RECENT_ITEMS = 5;

@Component({
  selector: 'app-payment',
  templateUrl: './payment.page.html',
  styleUrls: ['./payment.page.scss'],
  standalone: true,
  imports: [
    IonIcon,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonMenuButton,
    IonInput,
    IonButton,
    CommonModule,
    FormsModule,
  ]
})
export class PaymentPage implements OnInit {

  customerId: string = '';
  recentCustomerIds: string[] = [];

  constructor(private router: Router) {
    addIcons({
      chevronForwardOutline,
      clipboardOutline,
      keypadOutline,
      peopleOutline,
      searchOutline,
      timeOutline,
      trashOutline,
      walletOutline
    });
  }

  ngOnInit() {
    this.loadRecentCustomerIds();
  }

  async loadRecentCustomerIds() {
    const { value } = await Preferences.get({ key: RECENT_PAYMENT_CUSTOMERS_KEY });
    if (value) {
      try {
        const parsed = JSON.parse(value);
        if (Array.isArray(parsed)) {
          this.recentCustomerIds = parsed;
        }
      } catch {
        this.recentCustomerIds = [];
      }
    }
  }

  async saveRecentCustomerId(id: string) {
    const updated = [
      id,
      ...this.recentCustomerIds.filter((item) => item !== id)
    ].slice(0, MAX_RECENT_ITEMS);
    this.recentCustomerIds = updated;
    await Preferences.set({
      key: RECENT_PAYMENT_CUSTOMERS_KEY,
      value: JSON.stringify(updated)
    });
  }

  async clearRecentCustomerIds() {
    this.recentCustomerIds = [];
    await Preferences.remove({ key: RECENT_PAYMENT_CUSTOMERS_KEY });
  }

  async pasteCustomerId() {
    try {
      const { value } = await Clipboard.read();
      if (value) {
        this.customerId = value.trim();
      }
    } catch {
      // Abaikan jika izin clipboard tidak tersedia
    }
  }

  selectRecentId(id: string) {
    this.customerId = id;
    this.search();
  }

  goToCustomerSearch() {
    this.router.navigate(['/customer']);
  }

  async search() {
    const trimmed = this.customerId.trim();
    if (!trimmed) {
      return;
    }

    await this.saveRecentCustomerId(trimmed);
    this.router.navigate(['/payment', trimmed]);
  }

}
