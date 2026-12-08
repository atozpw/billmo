import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Clipboard } from '@capacitor/clipboard';
import { Device } from '@capacitor/device';
import { addIcons } from 'ionicons';
import {
  businessOutline,
  closeOutline,
  copyOutline,
  idCardOutline,
  informationCircleOutline,
  lockClosedOutline,
  logOutOutline,
  phonePortraitOutline
} from 'ionicons/icons';
import { AuthService } from 'src/app/services/auth.service';
import { ProfileService } from 'src/app/services/profile.service';
import { ChangePasswordService } from 'src/app/services/change-password.service';
import { environment } from 'src/environments/environment';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonMenuButton,
  IonList,
  IonLabel,
  IonItem,
  IonAvatar,
  IonButton,
  IonIcon,
  IonModal,
  IonInput,
  IonInputPasswordToggle,
  IonSkeletonText,
  LoadingController,
  AlertController,
  ToastController
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-account',
  templateUrl: './account.page.html',
  styleUrls: ['./account.page.scss'],
  standalone: true,
  imports: [
    IonSkeletonText,
    IonIcon,
    IonInputPasswordToggle,
    IonInput,
    IonModal,
    IonButton,
    IonItem,
    IonLabel,
    IonList,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonMenuButton,
    IonAvatar,
    CommonModule,
    FormsModule
  ]
})
export class AccountPage implements OnInit {

  @ViewChild('modal') modal?: IonModal;

  appVersion: string = environment.version;
  profile?: any;
  deviceId?: string;
  loading: any;
  isLoadingProfile: boolean = false;

  currentPassword: string = '';
  newPassword: string = '';
  confirmationPassword: string = '';

  constructor(
    private router: Router,
    private loadingCtrl: LoadingController,
    private alertController: AlertController,
    private toastCtrl: ToastController,
    private authService: AuthService,
    private profileService: ProfileService,
    private changePasswordService: ChangePasswordService
  ) {
    addIcons({
      businessOutline,
      closeOutline,
      copyOutline,
      idCardOutline,
      informationCircleOutline,
      lockClosedOutline,
      logOutOutline,
      phonePortraitOutline
    });
  }

  ngOnInit() {
    this.getProfile();
    this.getDeviceId();
  }

  getProfile() {
    this.isLoadingProfile = true;
    this.profileService.get()
      .subscribe({
        next: (response) => {
          if (response.status == 200) {
            this.profile = response.data.data;
          }
          this.isLoadingProfile = false;
        },
        error: () => {
          this.isLoadingProfile = false;
        }
      });
  }

  async getDeviceId() {
    const device = await Device.getId();
    this.deviceId = device.identifier;
  }

  async copyDeviceId() {
    if (!this.deviceId) {
      return;
    }

    await Clipboard.write({
      string: this.deviceId
    });
    await this.presentToast('Device ID telah disalin.', 'bottom');
  }

  async closePasswordModal() {
    await this.modal?.dismiss();
  }

  async changePassword() {
    if (!this.currentPassword || !this.newPassword || !this.confirmationPassword) {
      await this.presentToast('Semua kolom password wajib diisi.');
      return;
    }

    if (this.newPassword !== this.confirmationPassword) {
      await this.presentToast('Konfirmasi password baru tidak sesuai.');
      return;
    }

    await this.showLoading();
    const data = {
      currentPassword: this.currentPassword,
      newPassword: this.newPassword,
      confirmationPassword: this.confirmationPassword
    };

    this.changePasswordService.store(data)
      .subscribe({
        next: async (response) => {
          await this.hideLoading();
          if (response.status == 200) {
            await this.modal?.dismiss();
            this.resetPasswordForm();
            await this.presentAlert(
              'Berhasil',
              response.data?.responseMessage || 'Password berhasil diubah.'
            );
          } else {
            await this.presentToast(
              response.data?.responseMessage || 'Gagal mengubah password.'
            );
          }
        },
        error: async () => {
          await this.hideLoading();
          await this.presentToast('Terjadi kesalahan. Silakan coba lagi.');
        }
      });
  }

  resetPasswordForm() {
    this.currentPassword = '';
    this.newPassword = '';
    this.confirmationPassword = '';
  }

  async logout() {
    this.profileService.clearCache();
    await this.authService.clearAuthentication();
    this.router.navigate(['/login']);
  }

  async presentAlert(header: string, message: string) {
    const alert = await this.alertController.create({
      header: header,
      message: message,
      buttons: ['Tutup'],
      mode: 'ios'
    });
    await alert.present();
  }

  async presentToast(message: string, position: 'top' | 'bottom' = 'top') {
    const toast = await this.toastCtrl.create({
      message: message,
      duration: 3000,
      position: position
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
