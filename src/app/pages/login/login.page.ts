import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Device } from '@capacitor/device';
import { addIcons } from 'ionicons';
import {
  arrowForwardOutline,
  lockClosedOutline,
  personOutline,
  water
} from 'ionicons/icons';
import { AuthService } from 'src/app/services/auth.service';
import { environment } from 'src/environments/environment';
import {
  IonContent,
  IonInput,
  IonInputPasswordToggle,
  IonButton,
  IonIcon,
  ToastController,
  LoadingController
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [
    IonIcon,
    IonInputPasswordToggle,
    IonContent,
    IonInput,
    IonButton,
    CommonModule,
    FormsModule
  ]
})
export class LoginPage implements OnInit {

  appVersion: string = '';
  clientName: string = environment.clientName;

  username: string = '';
  password: string = '';
  deviceId: string = '';

  loading: any;

  constructor(
    private router: Router,
    private toastCtrl: ToastController,
    private loadingCtrl: LoadingController,
    private authService: AuthService
  ) {
    addIcons({
      arrowForwardOutline,
      lockClosedOutline,
      personOutline,
      water
    });

    if (this.authService.isAuthenticated) {
      this.router.navigate(['/home']);
    }
  }

  async ngOnInit() {
    this.getDeviceId();
    this.getVersion();
    if (await this.authService.authenticated()) {
      this.router.navigate(['/home']);
    }
  }

  async login() {
    const trimmedUsername = this.username.trim();
    if (!trimmedUsername || !this.password) {
      await this.presentToast('Username dan kata sandi wajib diisi.');
      return;
    }

    await this.showLoading();
    let data = {
      username: trimmedUsername,
      password: this.password,
      deviceId: this.deviceId
    };
    this.authService.login(data)
      .subscribe({
        next: async (response) => {
          await this.hideLoading();
          if (response.status == 200) {
            this.authService.storeAuthentication(response.data.data);
            this.router.navigate(['/home']);
          } else if (response.status == 401) {
            let token = response.data.data.token;
            this.router.navigate(['/register'], { queryParams: { token: token } });
          } else {
            await this.presentToast(response.data?.responseMessage || 'Login gagal.');
          }
        },
        error: async () => {
          await this.hideLoading();
          await this.presentToast('Terjadi kesalahan jaringan. Silakan coba lagi.');
        }
      });
  }

  async getDeviceId() {
    const device = await Device.getId();
    this.deviceId = device.identifier;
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

  getVersion() {
    this.appVersion = environment.version;
  }

}
