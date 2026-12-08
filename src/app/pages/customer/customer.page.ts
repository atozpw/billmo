import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Preferences } from '@capacitor/preferences';
import { addIcons } from 'ionicons';
import {
  informationCircleOutline,
  peopleOutline,
  searchOutline,
  timeOutline,
  trashOutline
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

const RECENT_SEARCHES_KEY = 'recentCustomerSearches';
const MAX_RECENT_SEARCHES = 5;

@Component({
  selector: 'app-customer',
  templateUrl: './customer.page.html',
  styleUrls: ['./customer.page.scss'],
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
    FormsModule
  ]
})
export class CustomerPage implements OnInit {

  keyword: string = '';
  recentSearches: string[] = [];

  constructor(private router: Router) {
    addIcons({
      informationCircleOutline,
      peopleOutline,
      searchOutline,
      timeOutline,
      trashOutline
    });
  }

  ngOnInit() {
    this.loadRecentSearches();
  }

  async loadRecentSearches() {
    const { value } = await Preferences.get({ key: RECENT_SEARCHES_KEY });
    if (value) {
      try {
        const parsed = JSON.parse(value);
        if (Array.isArray(parsed)) {
          this.recentSearches = parsed;
        }
      } catch {
        this.recentSearches = [];
      }
    }
  }

  async saveRecentSearch(term: string) {
    const updated = [
      term,
      ...this.recentSearches.filter((item) => item.toLowerCase() !== term.toLowerCase())
    ].slice(0, MAX_RECENT_SEARCHES);
    this.recentSearches = updated;
    await Preferences.set({
      key: RECENT_SEARCHES_KEY,
      value: JSON.stringify(updated)
    });
  }

  async clearRecentSearches() {
    this.recentSearches = [];
    await Preferences.remove({ key: RECENT_SEARCHES_KEY });
  }

  selectRecentSearch(term: string) {
    this.keyword = term;
    this.searchCustomer();
  }

  async searchCustomer() {
    const trimmed = this.keyword.trim();
    if (!trimmed) {
      return;
    }

    await this.saveRecentSearch(trimmed);
    this.router.navigate(['/customer-search'], { queryParams: { search: trimmed } });
  }

}
