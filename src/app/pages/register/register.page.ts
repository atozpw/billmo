import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Device } from '@capacitor/device';
import { addIcons } from 'ionicons';
import {
  arrowBackOutline,
  arrowForwardOutline,
  keyOutline,
  water
} from 'ionicons/icons';
import { AuthService } from 'src/app/services/auth.service';
import { environment } from 'src/environments/environment';
import {
  IonContent,
  IonInput,
  IonButton,
  IonIcon,
  ToastController,
  LoadingController
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: true,
  imports: [
    IonIcon,
    IonContent,
    IonInput,
    IonButton,
    CommonModule,
    FormsModule
  ]
})
export class RegisterPage implements OnInit {

  appVersion: string = '';
  clientName: string = environment.clientName;

  verificationCode: string = '';
  deviceId: string = '';
  token: string = '';

  loading: any;

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private toastCtrl: ToastController,
    private loadingCtrl: LoadingController,
    private authService: AuthService
  ) {
    addIcons({
      arrowBackOutline,
      arrowForwardOutline,
      keyOutline,
      water
    });
    this.getParamToken();
  }

  ngOnInit() {
    this.getDeviceId();
    this.getVersion();
  }

  async register() {
    const trimmedCode = this.verificationCode.trim();
    if (!trimmedCode) {
      await this.presentToast('Kode verifikasi wajib diisi.');
      return;
    }

    await this.showLoading();
    let data = {
      verificationCode: trimmedCode,
      deviceId: this.deviceId
    };
    this.authService.register(data, this.token)
      .subscribe({
        next: async (response) => {
          await this.hideLoading();
          await this.presentToast(response.data?.responseMessage || 'Registrasi diproses.');
          if (response.status == 200) {
            this.router.navigate(['/login']);
          }
        },
        error: async () => {
          await this.hideLoading();
          await this.presentToast('Terjadi kesalahan jaringan. Silakan coba lagi.');
        }
      });
  }

  backToLogin() {
    this.router.navigate(['/login']);
  }

  getParamToken() {
    this.token = this.activatedRoute.snapshot.queryParamMap.get('token') || '';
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
