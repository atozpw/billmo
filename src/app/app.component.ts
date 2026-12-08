import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { addIcons } from 'ionicons';
import { AuthService } from './services/auth.service';
import { ProfileService } from './services/profile.service';
import { environment } from 'src/environments/environment';
import {
  IonApp,
  IonSplitPane,
  IonMenu,
  IonContent,
  IonFooter,
  IonList,
  IonMenuToggle,
  IonItem,
  IonIcon,
  IonLabel,
  IonRouterOutlet
} from '@ionic/angular/standalone';
import {
  documentTextOutline,
  homeOutline,
  peopleOutline,
  personOutline,
  settingsOutline,
  walletOutline,
  water
} from 'ionicons/icons';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    CommonModule,
    IonApp,
    IonSplitPane,
    IonMenu,
    IonContent,
    IonFooter,
    IonList,
    IonMenuToggle,
    IonItem,
    IonIcon,
    IonLabel,
    IonRouterOutlet
  ],
})
export class AppComponent {

  clientName: string = '';
  appVersion: string = '';

  public mainPages = [
    { title: 'Beranda', url: '/home', icon: 'home' },
    { title: 'Info Pelanggan', url: '/customer', icon: 'people' },
    { title: 'Pembayaran', url: '/payment', icon: 'wallet' },
    { title: 'Penerimaan', url: '/report', icon: 'document-text' },
  ];

  public accountPages = [
    { title: 'Akun Saya', url: '/account', icon: 'person' },
    { title: 'Pengaturan', url: '/setting', icon: 'settings' },
  ];

  constructor(
    private authService: AuthService,
    private profileService: ProfileService
  ) {
    addIcons({
      documentTextOutline,
      homeOutline,
      peopleOutline,
      personOutline,
      settingsOutline,
      walletOutline,
      water
    });

    this.checkSession();
    this.getEnvironment();
  }

  get isAuthenticated(): boolean {
    return this.authService.isAuthenticated;
  }

  async checkSession() {
    const isLoggedIn = await this.authService.authenticated();
    if (!isLoggedIn) {
      return;
    }

    this.profileService.get().subscribe();
  }

  getEnvironment() {
    this.clientName = environment.clientName;
    this.appVersion = environment.version;
  }

}
