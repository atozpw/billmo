import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BleClient, BleService } from '@capacitor-community/bluetooth-le';
import { Preferences } from '@capacitor/preferences';
import { addIcons } from 'ionicons';
import {
  bluetoothOutline,
  informationCircleOutline,
  printOutline,
  trashOutline
} from 'ionicons/icons';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonMenuButton,
  IonButton,
  IonIcon,
  ToastController
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-setting',
  templateUrl: './setting.page.html',
  styleUrls: ['./setting.page.scss'],
  standalone: true,
  imports: [
    IonIcon,
    IonButton,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonMenuButton,
    CommonModule,
    FormsModule
  ]
})
export class SettingPage implements OnInit {

  deviceId: string = '';
  deviceName: string = '';
  serviceUuid?: string;
  characteristicUuid?: string;

  constructor(private toastCtrl: ToastController) {
    addIcons({
      bluetoothOutline,
      informationCircleOutline,
      printOutline,
      trashOutline
    });
  }

  get isPrinterConfigured(): boolean {
    return !!this.deviceId && this.deviceId !== 'Not Set';
  }

  async ngOnInit() {
    await this.getDeviceId();
    try {
      await this.bluetoothInit();
    } catch {
      // Abaikan jika Bluetooth tidak tersedia pada platform saat ini
    }
  }

  async bluetoothInit() {
    await BleClient.initialize({ androidNeverForLocation: true });
  }

  async bluetoothConnect(deviceId: string) {
    await BleClient.connect(deviceId);
  }

  async bluetoothDisconnect(deviceId: string) {
    await BleClient.disconnect(deviceId);
  }

  async bluetoothVerifyAndEnabled() {
    if (!await BleClient.isEnabled()) {
      await BleClient.enable();
    }
  }

  async bluetoothAssignServices() {
    const { value } = await Preferences.get({ key: 'bluetoothDeviceId' });
    let bleService: BleService[] = await BleClient.getServices(value || '');
    if (bleService.length > 0 && bleService[3]?.characteristics?.length > 0) {
      await Preferences.set({ key: 'bluetoothServiceUuid', value: bleService[3].uuid });
      await Preferences.set({ key: 'bluetoothCharacteristicUuid', value: bleService[3].characteristics[0].uuid });
    }
  }

  async bluetoothScan() {
    try {
      await this.bluetoothVerifyAndEnabled();
      await this.bluetoothInit();
      let bleDevice = await BleClient.requestDevice({ allowDuplicates: false });
      if (bleDevice) {
        this.deviceId = bleDevice.deviceId;
        this.deviceName = bleDevice.name || '';
        await BleClient.connect(bleDevice.deviceId, this.bluetoothDisconnect);
        await Preferences.set({ key: 'bluetoothDeviceId', value: bleDevice.deviceId });
        if (bleDevice.name) {
          await Preferences.set({ key: 'bluetoothDeviceName', value: bleDevice.name });
        } else {
          await Preferences.remove({ key: 'bluetoothDeviceName' });
        }
        await this.bluetoothAssignServices();
        await this.presentToast('Printer berhasil terhubung.');
      }
    } catch {
      // Abaikan jika pengguna membatalkan pemindaian Bluetooth
    }
  }

  async clearPrinter() {
    this.deviceId = '';
    this.deviceName = '';
    await Preferences.remove({ key: 'bluetoothDeviceId' });
    await Preferences.remove({ key: 'bluetoothDeviceName' });
    await Preferences.remove({ key: 'bluetoothServiceUuid' });
    await Preferences.remove({ key: 'bluetoothCharacteristicUuid' });
    await this.presentToast('Pengaturan printer telah dihapus.');
  }

  async getDeviceId() {
    const { value } = await Preferences.get({ key: 'bluetoothDeviceId' });
    const nameResult = await Preferences.get({ key: 'bluetoothDeviceName' });
    this.deviceId = value || '';
    this.deviceName = nameResult.value || '';
  }

  async presentToast(message: string) {
    const toast = await this.toastCtrl.create({
      message: message,
      duration: 3000,
      position: 'top'
    });
    await toast.present();
  }

}
