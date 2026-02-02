import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { AlertController } from '@ionic/angular';
import { ActivatedRoute } from '@angular/router'; // Import ActivatedRoute
import { environment } from '../../environments/environment';

interface Service {
  id: number;
  name: string;
  price: string;
}

@Component({
  selector: 'app-tab3',
  templateUrl: 'tab3.page.html',
  styleUrls: ['tab3.page.scss'],
  standalone: false,
})
export class Tab3Page implements OnInit {
  bookingForm!: FormGroup;
  isSubmitting = false;
  showSuccess = false;

  // Set minDate ke hari ini
  minDate: string;
  // Set defaultDate ke besok (hari ke hari kemudian)
  defaultDate: string;
  maxDate: string;

  // Waktu yang tersedia (akan difilter berdasarkan tanggal)
  allTimes = [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
    '15:00', '15:30', '16:00', '16:30', '17:00', '17:30',
    '18:00', '18:30', '19:00', '19:30'
  ];

  // Waktu yang tersedia untuk ditampilkan (akan diupdate berdasarkan tanggal)
  availableTimes: string[] = [];

  services: Service[] = [
    { id: 1, name: 'Haircut & Styling', price: 'Rp 75.000' },
    { id: 2, name: 'Hair Coloring', price: 'Rp 350.000' },
    { id: 3, name: 'Hair Treatment', price: 'Rp 150.000' },
    { id: 4, name: 'Hair Spa', price: 'Rp 200.000' },
    { id: 5, name: 'Hair Wash & Blow', price: 'Rp 60.000' },
    { id: 6, name: 'Hair Extension', price: 'Rp 1.500.000' },
    { id: 7, name: 'Manicure & Pedicure', price: 'Rp 120.000' },
    { id: 8, name: 'Facial Treatment', price: 'Rp 250.000' },
    { id: 9, name: 'Hair Rebonding', price: 'Rp 800.000' },
    { id: 10, name: 'Hair Perm', price: 'Rp 500.000' },
    { id: 11, name: 'Bridal Makeup', price: 'Rp 1.200.000' },
    { id: 12, name: 'Hair Highlight', price: 'Rp 400.000' }
  ];

  constructor(
    private formBuilder: FormBuilder,
    private http: HttpClient,
    private alertController: AlertController,
    private route: ActivatedRoute
  ) {
    // Set timezone ke Asia/Jakarta untuk konsistensi
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // Min date adalah hari ini
    this.minDate = today.toISOString().split('T')[0];

    // Default date adalah besok (hari ke hari kemudian)
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    this.defaultDate = tomorrow.toISOString().split('T')[0];

    // Max date adalah 90 hari ke depan
    const maxDateObj = new Date(today);
    maxDateObj.setDate(maxDateObj.getDate() + 90);
    this.maxDate = maxDateObj.toISOString().split('T')[0];
  }

  ngOnInit() {
    this.bookingForm = this.formBuilder.group({
      nama: ['', [Validators.required, Validators.minLength(3)]],
      telepon: ['', [Validators.required, Validators.pattern(/^[0-9]{10,13}$/)]],
      email: ['', [Validators.required, Validators.email]],
      layanan: ['', Validators.required],
      tanggal: [this.defaultDate, Validators.required], // Set default ke besok
      waktu: ['', Validators.required],
      catatan: ['']
    });

    // Update available times berdasarkan tanggal default (besok)
    this.updateAvailableTimes(this.defaultDate);

    // Listen to tanggal changes untuk update available times
    this.bookingForm.get('tanggal')?.valueChanges.subscribe((tanggal) => {
      if (tanggal) {
        this.updateAvailableTimes(tanggal);
        // Reset waktu jika waktu yang dipilih tidak tersedia lagi
        const selectedTime = this.bookingForm.get('waktu')?.value;
        if (selectedTime && !this.availableTimes.includes(selectedTime)) {
          this.bookingForm.get('waktu')?.setValue('');
        }
      }
    });

    // Check query params for service_id
    this.route.queryParams.subscribe(params => {
      if (params['service_id']) {
        const serviceId = parseInt(params['service_id'], 10);
        // Pastikan service list sudah ready atau cari di list static
        // Karena services static, kita bisa langsung set
        this.bookingForm.patchValue({
          layanan: serviceId
        });
      }
    });
  }

  /**
   * Update available times berdasarkan tanggal yang dipilih
   * Jika tanggal adalah hari ini, filter waktu yang sudah lewat
   */
  updateAvailableTimes(selectedDate: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const selected = new Date(selectedDate);
    selected.setHours(0, 0, 0, 0);

    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    const currentTime = currentHour * 60 + currentMinute; // Convert ke menit

    // Jika tanggal yang dipilih adalah hari ini
    if (selected.getTime() === today.getTime()) {
      // Filter waktu yang sudah lewat
      this.availableTimes = this.allTimes.filter(time => {
        const [hour, minute] = time.split(':').map(Number);
        const timeInMinutes = hour * 60 + minute;
        // Tambahkan buffer 30 menit - waktu harus minimal 30 menit dari sekarang
        return timeInMinutes > (currentTime + 30);
      });
    } else {
      // Jika tanggal di masa depan, semua waktu tersedia
      this.availableTimes = [...this.allTimes];
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.bookingForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  async onSubmit() {
    if (this.bookingForm.invalid) {
      // Mark all fields as touched to show errors
      Object.keys(this.bookingForm.controls).forEach(key => {
        this.bookingForm.get(key)?.markAsTouched();
      });

      const alert = await this.alertController.create({
        header: 'Form Tidak Valid',
        message: 'Silakan lengkapi semua field yang wajib diisi.',
        buttons: ['OK']
      });
      await alert.present();
      return;
    }

    this.isSubmitting = true;
    const formData = this.bookingForm.value;

    // Format tanggal untuk dikirim ke API (pastikan format YYYY-MM-DD)
    let tanggal = formData.tanggal;

    // Handle berbagai format tanggal
    if (!tanggal) {
      console.error('Tanggal tidak boleh kosong');
      return;
    }

    // ion-datetime mengembalikan ISO string, ambil hanya bagian tanggalnya
    if (tanggal.includes('T')) {
      tanggal = tanggal.split('T')[0];
    }

    // Jika masih ada format lain, convert ke YYYY-MM-DD
    if (tanggal.includes('/')) {
      const parts = tanggal.split('/');
      if (parts.length === 3) {
        // Asumsi format DD/MM/YYYY (format Indonesia)
        tanggal = `${parts[2]}-${parts[1]}-${parts[0]}`;
      }
    }

    // Pastikan format akhir adalah YYYY-MM-DD
    const dateObj = new Date(tanggal);
    if (isNaN(dateObj.getTime())) {
      const alert = await this.alertController.create({
        header: 'Format Tanggal Tidak Valid',
        message: 'Silakan pilih tanggal yang valid.',
        buttons: ['OK']
      });
      await alert.present();
      this.isSubmitting = false;
      return;
    }

    // Format ke YYYY-MM-DD
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    tanggal = `${year}-${month}-${day}`;

    // Validasi tanggal tidak boleh di masa lalu
    const bookingDate = new Date(tanggal + 'T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (bookingDate < today) {
      const alert = await this.alertController.create({
        header: 'Tanggal Tidak Valid',
        message: 'Tanggal booking tidak boleh di masa lalu. Silakan pilih tanggal hari ini atau masa depan.',
        buttons: ['OK']
      });
      await alert.present();
      this.isSubmitting = false;
      return;
    }

    // Validasi waktu jika tanggal adalah hari ini
    if (bookingDate.getTime() === today.getTime()) {
      const now = new Date();
      const currentHour = now.getHours();
      const currentMinute = now.getMinutes();
      const currentTime = currentHour * 60 + currentMinute;

      const [selectedHour, selectedMinute] = formData.waktu.split(':').map(Number);
      const selectedTime = selectedHour * 60 + selectedMinute;

      // Waktu harus minimal 30 menit dari sekarang
      if (selectedTime <= (currentTime + 30)) {
        const alert = await this.alertController.create({
          header: 'Waktu Tidak Valid',
          message: 'Waktu booking harus minimal 30 menit dari sekarang. Silakan pilih waktu yang lebih lambat.',
          buttons: ['OK']
        });
        await alert.present();
        this.isSubmitting = false;
        return;
      }
    }

    const bookingData = {
      nama: formData.nama,
      telepon: formData.telepon,
      email: formData.email,
      layanan_id: formData.layanan,
      layanan_nama: this.services.find(s => s.id === formData.layanan)?.name || '',
      tanggal: tanggal,
      waktu: formData.waktu,
      catatan: formData.catatan || '',
      status: 'booked',
      created_at: new Date().toISOString()
    };

    console.log('Sending booking data:', bookingData);

    // Kirim ke API
    this.http.post(`${environment.apiUrl}/api/booking.php`, bookingData)
      .subscribe({
        next: async (response: any) => {
          this.isSubmitting = false;
          this.showSuccess = true;

          // Scroll to top to show success message
          const content = document.querySelector('ion-content');
          if (content) {
            content.scrollToTop(500);
          }

          const alert = await this.alertController.create({
            header: 'Berhasil!',
            message: 'Pendaftaran booking Anda telah berhasil dikirim. Kami akan menghubungi Anda untuk konfirmasi.',
            buttons: ['OK']
          });
          await alert.present();
        },
        error: async (error) => {
          this.isSubmitting = false;
          console.error('Error submitting booking:', error);
          console.error('Error details:', {
            status: error.status,
            statusText: error.statusText,
            message: error.message,
            error: error.error
          });

          let errorMessage = 'Terjadi kesalahan saat mengirim data. Silakan coba lagi atau hubungi kami langsung.';

          if (error.error && error.error.message) {
            errorMessage = error.error.message;
            if (error.error.data && error.error.data.errors) {
              errorMessage += '\n\n' + error.error.data.errors.join('\n');
            }
          } else if (error.status === 0) {
            errorMessage = 'Tidak dapat terhubung ke server. Pastikan XAMPP sudah running dan API dapat diakses.';
          } else if (error.status === 404) {
            errorMessage = 'Endpoint API tidak ditemukan. Periksa konfigurasi API URL.';
          } else if (error.status === 500) {
            errorMessage = 'Server error. Periksa error log di XAMPP.';
          }

          const alert = await this.alertController.create({
            header: 'Error',
            message: errorMessage,
            buttons: ['OK']
          });
          await alert.present();
        }
      });
  }

  resetForm() {
    this.bookingForm.reset({
      tanggal: this.defaultDate, // Reset ke besok
      waktu: '',
      nama: '',
      telepon: '',
      email: '',
      layanan: '',
      catatan: ''
    });
    this.showSuccess = false;
    // Update available times untuk tanggal default
    this.updateAvailableTimes(this.defaultDate);
    Object.keys(this.bookingForm.controls).forEach(key => {
      this.bookingForm.get(key)?.markAsUntouched();
    });
  }
}
