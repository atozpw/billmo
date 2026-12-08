import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { locationOutline, personOutline, searchOutline } from 'ionicons/icons';
import { CustomerService } from 'src/app/services/customer.service';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonBackButton,
  IonList,
  IonItem,
  IonLabel,
  IonInput,
  IonButton,
  IonIcon,
  IonRefresher,
  IonRefresherContent,
  IonSkeletonText
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-customer-search',
  templateUrl: './customer-search.page.html',
  styleUrls: ['./customer-search.page.scss'],
  standalone: true,
  imports: [
    IonSkeletonText,
    IonRefresherContent,
    IonRefresher,
    IonIcon,
    IonButton,
    IonInput,
    IonLabel,
    IonItem,
    IonList,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonBackButton,
    CommonModule,
    FormsModule
  ]
})
export class CustomerSearchPage implements OnInit {

  customers: any[] = [];
  search: string = '';
  lastQuery: string = '';
  isLoading: boolean = false;

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private customerService: CustomerService
  ) {
    addIcons({ locationOutline, personOutline, searchOutline });
    this.search = this.activatedRoute.snapshot.queryParamMap.get('search') || '';
    this.lastQuery = this.search;
  }

  ngOnInit() {
    this.getCustomers();
  }

  onSearch() {
    const trimmed = this.search.trim();
    if (!trimmed) {
      return;
    }
    this.search = trimmed;
    this.lastQuery = trimmed;
    this.getCustomers();
  }

  getCustomers(event?: any) {
    if (!event) {
      this.isLoading = true;
    }

    this.customerService.all(this.lastQuery)
      .subscribe({
        next: (response) => {
          const data = Array.isArray(response.data?.data) ? response.data.data : [];
          this.customers = data;
          this.isLoading = false;
          event?.target?.complete();
        },
        error: () => {
          this.customers = [];
          this.isLoading = false;
          event?.target?.complete();
        }
      });
  }

  handleRefresh(event: any) {
    this.getCustomers(event);
  }

  findCustomer(id: string) {
    this.router.navigate(['/customer', id]);
  }

  trackItems(index: number, itemObject: any) {
    return itemObject.id;
  }

}
