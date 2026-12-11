import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule, formatNumber } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { logoWhatsapp, printOutline } from 'ionicons/icons';
import { BleClient, textToDataView } from '@capacitor-community/bluetooth-le';
import { Preferences } from '@capacitor/preferences';
import { PaymentService } from 'src/app/services/payment.service';
import { ReceiptService } from 'src/app/services/receipt.service';
import {
  IonContent,
  IonFooter,
  IonButton,
  IonIcon,
  IonModal,
  IonInput,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonSkeletonText,
  AlertController,
  LoadingController,
  ToastController
} from '@ionic/angular/standalone';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-payment-success',
  templateUrl: './payment-success.page.html',
  styleUrls: ['./payment-success.page.scss'],
  standalone: true,
  imports: [
    IonSkeletonText,
    IonIcon,
    IonFooter,
    IonInput,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonModal,
    IonContent,
    IonButton,
    CommonModule,
    FormsModule,
  ]
})
export class PaymentSuccessPage implements OnInit {

  @ViewChild('modal') modal?: IonModal;

  payment?: any;
  clientFee: number = environment.clientFee;
  billTotal: number = 0;
  grandTotal: number = 0;

  deviceId: string = '';
  serviceUuid: string = '';
  characteristicUuid: string = '';

  paymentId: string = '';
  whatsappNumber: string = '';
  whatsappFormat: 'jpg' | 'pdf' = 'jpg';

  isPrinting: boolean = false;
  isSending: boolean = false;
  loading: any;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private paymentService: PaymentService,
    private receiptService: ReceiptService,
    private alertController: AlertController,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController
  ) {
    addIcons({ logoWhatsapp, printOutline });
    this.paymentId = this.route.snapshot.paramMap.get('id') || '0';
  }

  async ngOnInit() {
    await this.getDeviceId();
    await this.getServiceUuid();
    await this.getCharacteristicUuid();
    await this.getPayment();
  }

  async getPayment() {
    this.paymentService.find(this.paymentId)
      .subscribe((payment) => {
        this.payment = payment.data.data;
        this.calculateTotals();
      });
  }

  calculateTotals() {
    let total = 0;
    const bills = this.payment?.billDetails || [];
    for (const bill of bills) {
      total += parseInt(bill.total || '0', 10);
    }
    this.billTotal = total;
    this.grandTotal = total + this.clientFee;
  }

  async bluetoothConnect(deviceId: string) {
    await BleClient.connect(deviceId);
  }

  async bluetoothDisconnect(deviceId: string) {
    await BleClient.disconnect(deviceId);
  }

  async getDeviceId() {
    const { value } = await Preferences.get({ key: 'bluetoothDeviceId' });
    this.deviceId = value || "";
  }

  async getServiceUuid() {
    const { value } = await Preferences.get({ key: 'bluetoothServiceUuid' });
    this.serviceUuid = value || "";
  }

  async getCharacteristicUuid() {
    const { value } = await Preferences.get({ key: 'bluetoothCharacteristicUuid' });
    this.characteristicUuid = value || "";
  }

  async printLineFeed(deviceId: string, serviceUuid: string, characteristicUuid: string) {
    await BleClient.write(deviceId, serviceUuid, characteristicUuid, new DataView((new Uint8Array([10])).buffer));
  }

  async printTurnOnBold(deviceId: string, serviceUuid: string, characteristicUuid: string) {
    const boldOn = new Uint8Array([27, 69, 1]);
    await BleClient.write(deviceId, serviceUuid, characteristicUuid, new DataView(boldOn.buffer));
  }

  async printTurnOffBold(deviceId: string, serviceUuid: string, characteristicUuid: string) {
    const boldOff = new Uint8Array([27, 69, 0]);
    await BleClient.write(deviceId, serviceUuid, characteristicUuid, new DataView(boldOff.buffer));
  }

  async printFeedLeft(deviceId: string, serviceUuid: string, characteristicUuid: string) {
    const left = new Uint8Array([27, 97, 0]);
    await BleClient.write(deviceId, serviceUuid, characteristicUuid, new DataView(left.buffer));
  }

  async printFeedCenter(deviceId: string, serviceUuid: string, characteristicUuid: string) {
    const center = new Uint8Array([27, 97, 1]);
    await BleClient.write(deviceId, serviceUuid, characteristicUuid, new DataView(center.buffer));
  }

  async printFeedRight(deviceId: string, serviceUuid: string, characteristicUuid: string) {
    const right = new Uint8Array([27, 97, 2]);
    await BleClient.write(deviceId, serviceUuid, characteristicUuid, new DataView(right.buffer));
  }

  async printWriteData(deviceId: string, serviceUuid: string, characteristicUuid: string, text: string) {
    await BleClient.write(deviceId, serviceUuid, characteristicUuid, textToDataView(text));
  }

  async printUnderLine(deviceId: string, serviceUuid: string, characteristicUuid: string) {
    await BleClient.write(deviceId, serviceUuid, characteristicUuid, textToDataView('-'.repeat(30)));
  }

  async printNewEmptyLine(deviceId: string, serviceUuid: string, characteristicUuid: string) {
    await BleClient.write(deviceId, serviceUuid, characteristicUuid, textToDataView(`${' '.repeat(30)}\n`));
  }

  async buttonPrintReceipt() {
    if (this.isPrinting) {
      return;
    }

    if (!this.payment) {
      await this.presentToast('Data pembayaran belum tersedia.');
      return;
    }

    if (!this.deviceId || !this.serviceUuid || !this.characteristicUuid) {
      await this.presentToast('Printer Bluetooth belum diatur. Silakan atur di menu Pengaturan.');
      return;
    }

    this.isPrinting = true;
    let isConnected = false;
    await this.showLoading();

    try {
      await this.bluetoothConnect(this.deviceId);
      isConnected = true;

      await this.printTurnOnBold(this.deviceId, this.serviceUuid, this.characteristicUuid);
      await this.printWriteData(this.deviceId, this.serviceUuid, this.characteristicUuid, environment.clientName.toUpperCase());
      await this.printLineFeed(this.deviceId, this.serviceUuid, this.characteristicUuid);
      await this.printWriteData(this.deviceId, this.serviceUuid, this.characteristicUuid, `NPWP : ${environment.clientNpwp}`);
      await this.printLineFeed(this.deviceId, this.serviceUuid, this.characteristicUuid);
      await this.printUnderLine(this.deviceId, this.serviceUuid, this.characteristicUuid);
      await this.printTurnOffBold(this.deviceId, this.serviceUuid, this.characteristicUuid);
      await this.printLineFeed(this.deviceId, this.serviceUuid, this.characteristicUuid);

      await this.printFeedLeft(this.deviceId, this.serviceUuid, this.characteristicUuid);
      await this.printWriteData(this.deviceId, this.serviceUuid, this.characteristicUuid, `No. Trx  : ${this.payment.id}`);
      await this.printLineFeed(this.deviceId, this.serviceUuid, this.characteristicUuid);
      await this.printWriteData(this.deviceId, this.serviceUuid, this.characteristicUuid, `Waktu    : ${this.payment.trxDate}`);
      await this.printLineFeed(this.deviceId, this.serviceUuid, this.characteristicUuid);
      await this.printWriteData(this.deviceId, this.serviceUuid, this.characteristicUuid, `Kasir    : ${this.payment.cashier}`);
      await this.printLineFeed(this.deviceId, this.serviceUuid, this.characteristicUuid);
      await this.printLineFeed(this.deviceId, this.serviceUuid, this.characteristicUuid);
      await this.printWriteData(this.deviceId, this.serviceUuid, this.characteristicUuid, `No. SR   : ${this.payment.customerNo}`);
      await this.printLineFeed(this.deviceId, this.serviceUuid, this.characteristicUuid);
      await this.printWriteData(this.deviceId, this.serviceUuid, this.characteristicUuid, `Nama     : ${this.payment.customerName}`);
      await this.printLineFeed(this.deviceId, this.serviceUuid, this.characteristicUuid);
      await this.printWriteData(this.deviceId, this.serviceUuid, this.characteristicUuid, `Alamat   : ${this.payment.customerAddress}`);
      await this.printLineFeed(this.deviceId, this.serviceUuid, this.characteristicUuid);
      await this.printWriteData(this.deviceId, this.serviceUuid, this.characteristicUuid, `Golongan : ${this.payment.customerGroup}`);
      await this.printLineFeed(this.deviceId, this.serviceUuid, this.characteristicUuid);
      await this.printUnderLine(this.deviceId, this.serviceUuid, this.characteristicUuid);

      let grandTotal = 0;

      for (const bill of this.payment.billDetails || []) {
        await this.printLineFeed(this.deviceId, this.serviceUuid, this.characteristicUuid);
        await this.printWriteData(this.deviceId, this.serviceUuid, this.characteristicUuid, `Rekening ${bill.month} ${bill.year}`);
        await this.printLineFeed(this.deviceId, this.serviceUuid, this.characteristicUuid);
        await this.printWriteData(this.deviceId, this.serviceUuid, this.characteristicUuid, `Stand Meter  : ${bill.lastWm} - ${bill.currentWm}`);
        await this.printLineFeed(this.deviceId, this.serviceUuid, this.characteristicUuid);
        await this.printWriteData(this.deviceId, this.serviceUuid, this.characteristicUuid, `Pemakaian    : ${bill.waterUsage} m3`);
        await this.printLineFeed(this.deviceId, this.serviceUuid, this.characteristicUuid);
        await this.printWriteData(this.deviceId, this.serviceUuid, this.characteristicUuid, `Uang Air     : ${this.formatNumberFromString(bill.amount)}`);
        await this.printLineFeed(this.deviceId, this.serviceUuid, this.characteristicUuid);
        await this.printWriteData(this.deviceId, this.serviceUuid, this.characteristicUuid, `Beban Tetap  : ${this.formatNumber(parseInt(bill.adminFee || '0', 10) + parseInt(bill.meterCost || '0', 10))}`);
        await this.printLineFeed(this.deviceId, this.serviceUuid, this.characteristicUuid);
        await this.printWriteData(this.deviceId, this.serviceUuid, this.characteristicUuid, `Denda        : ${this.formatNumberFromString(bill.additionalAmount)}`);
        await this.printLineFeed(this.deviceId, this.serviceUuid, this.characteristicUuid);
        await this.printWriteData(this.deviceId, this.serviceUuid, this.characteristicUuid, `Materai      : 0`);
        await this.printLineFeed(this.deviceId, this.serviceUuid, this.characteristicUuid);
        await this.printWriteData(this.deviceId, this.serviceUuid, this.characteristicUuid, `Total        : ${this.formatNumberFromString(bill.total)}`);
        await this.printLineFeed(this.deviceId, this.serviceUuid, this.characteristicUuid);
        grandTotal += parseInt(bill.total || '0', 10);
      }

      await this.printUnderLine(this.deviceId, this.serviceUuid, this.characteristicUuid);
      await this.printLineFeed(this.deviceId, this.serviceUuid, this.characteristicUuid);
      await this.printWriteData(this.deviceId, this.serviceUuid, this.characteristicUuid, `Total Tag.   : ${this.formatNumber(grandTotal)}`);
      await this.printLineFeed(this.deviceId, this.serviceUuid, this.characteristicUuid);
      await this.printWriteData(this.deviceId, this.serviceUuid, this.characteristicUuid, `By. Layanan  : ${this.formatNumber(environment.clientFee)}`);
      await this.printLineFeed(this.deviceId, this.serviceUuid, this.characteristicUuid);
      await this.printWriteData(this.deviceId, this.serviceUuid, this.characteristicUuid, `Grand Total  : ${this.formatNumber(grandTotal + environment.clientFee)}`);
      await this.printLineFeed(this.deviceId, this.serviceUuid, this.characteristicUuid);
      await this.printUnderLine(this.deviceId, this.serviceUuid, this.characteristicUuid);
      await this.printLineFeed(this.deviceId, this.serviceUuid, this.characteristicUuid);
      await this.printWriteData(this.deviceId, this.serviceUuid, this.characteristicUuid, `Resi ini dibuat oleh komputer`);
      await this.printLineFeed(this.deviceId, this.serviceUuid, this.characteristicUuid);
      await this.printWriteData(this.deviceId, this.serviceUuid, this.characteristicUuid, `dan merupakan alat bukti`);
      await this.printLineFeed(this.deviceId, this.serviceUuid, this.characteristicUuid);
      await this.printWriteData(this.deviceId, this.serviceUuid, this.characteristicUuid, `pembayaran yang sah`);
      await this.printLineFeed(this.deviceId, this.serviceUuid, this.characteristicUuid);

      await this.printNewEmptyLine(this.deviceId, this.serviceUuid, this.characteristicUuid);
      await this.printNewEmptyLine(this.deviceId, this.serviceUuid, this.characteristicUuid);
      await this.printNewEmptyLine(this.deviceId, this.serviceUuid, this.characteristicUuid);
      await this.printNewEmptyLine(this.deviceId, this.serviceUuid, this.characteristicUuid);
    } catch {
      await this.presentToast('Gagal mencetak bukti bayar. Pastikan printer menyala dan terhubung.');
    } finally {
      if (isConnected) {
        try {
          await this.bluetoothDisconnect(this.deviceId);
        } catch {
          // Abaikan error saat memutus koneksi Bluetooth
        }
      }
      await this.hideLoading();
      this.isPrinting = false;
    }
  }

  async buttonSendReceipt() {
    if (this.isSending) {
      return;
    }

    const trimmedNumber = this.whatsappNumber.trim();
    if (!trimmedNumber) {
      await this.presentToast('Nomor WhatsApp wajib diisi.');
      return;
    }

    this.isSending = true;
    await this.showLoading();

    const data = {
      number: trimmedNumber,
      trxId: this.paymentId,
      format: this.whatsappFormat
    };

    this.receiptService.send(data)
      .subscribe({
        next: async (response) => {
          await this.hideLoading();
          this.isSending = false;
          if (response.status == 200) {
            await this.modal?.dismiss();
            const alert = await this.alertController.create({
              header: 'Berhasil',
              message: 'Bukti bayar berhasil dikirim.',
              buttons: ['Tutup'],
              mode: 'ios'
            });
            await alert.present();
          } else {
            await this.presentToast(response.data?.responseMessage || 'Gagal mengirim bukti bayar.');
          }
        },
        error: async () => {
          await this.hideLoading();
          this.isSending = false;
          await this.presentToast('Terjadi kesalahan jaringan. Silakan coba lagi.');
        }
      });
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

  formatNumber(value: number): string {
    return formatNumber(value, 'en-US');
  }

  formatNumberFromString(value: string): string {
    return formatNumber(parseInt(value), 'en-US');
  }

  buttonClose() {
    this.router.navigate(['/payment']);
  }

}
