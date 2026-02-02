import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AlertController, RefresherCustomEvent } from '@ionic/angular';
import { environment } from '../../environments/environment';

interface Booking {
  id: number;
  nama: string;
  telepon: string;
  email: string;
  layanan_id: number;
  layanan_nama: string;
  tanggal: string;
  waktu: string;
  catatan?: string;
  status: 'booked' | 'in_progress' | 'completed';
  created_at: string;
  updated_at: string;
}

@Component({
  selector: 'app-tab4',
  templateUrl: 'tab4.page.html',
  styleUrls: ['tab4.page.scss'],
  standalone: false,
})
export class Tab4Page implements OnInit {
  bookings: Booking[] = [];
  filteredBookings: Booking[] = [];
  selectedFilter: string = 'all';
  
  // Durasi layanan dalam menit (untuk estimasi selesai)
  serviceDurations: { [key: number]: number } = {
    1: 45,   // Haircut & Styling
    2: 120,  // Hair Coloring
    3: 60,   // Hair Treatment
    4: 90,   // Hair Spa
    5: 30,   // Hair Wash & Blow
    6: 180,  // Hair Extension
    7: 60,   // Manicure & Pedicure
    8: 90,   // Facial Treatment
    9: 240,  // Hair Rebonding
    10: 180, // Hair Perm
    11: 150, // Bridal Makeup
    12: 150  // Hair Highlight
  };
  isLoading = false;

  constructor(
    private http: HttpClient,
    private alertController: AlertController
  ) {}

  ngOnInit() {
    this.loadBookings();
  }

  ionViewWillEnter() {
    // Refresh data setiap kali halaman dibuka
    this.loadBookings();
  }

  loadBookings() {
    this.isLoading = true;
    
    this.http.get<{success: boolean, data: Booking[]}>(`${environment.apiUrl}/api/booking.php`)
      .subscribe({
        next: (response) => {
          this.isLoading = false;
          if (response.success && response.data) {
            // Sort by created_at descending (terbaru di atas)
            this.bookings = response.data.sort((a, b) => {
              return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
            });
            this.filterBookings();
          } else {
            this.bookings = [];
            this.filteredBookings = [];
          }
        },
        error: (error) => {
          this.isLoading = false;
          console.error('Error loading bookings:', error);
          this.bookings = [];
          this.filteredBookings = [];
          
          // Show error only if it's not a network error
          if (error.status !== 0) {
            this.showErrorAlert('Gagal memuat data antrian. Silakan coba lagi.');
          }
        }
      });
  }

  filterBookings() {
    if (this.selectedFilter === 'all') {
      this.filteredBookings = this.bookings;
    } else {
      this.filteredBookings = this.bookings.filter(
        booking => booking.status === this.selectedFilter
      );
    }
  }

  refreshBookings() {
    this.isLoading = true;
    // Update semua status terlebih dahulu
    this.http.get<{success: boolean, message: string, data?: any}>(`${environment.apiUrl}/api/booking.php?action=update_all_status`)
      .subscribe({
        next: (response) => {
          console.log('Status update response:', response);
          if (response.success && response.data) {
            console.log(`Updated ${response.data.updated} booking(s)`);
          }
          // Setelah update status, load ulang bookings
          this.loadBookings();
        },
        error: (error) => {
          console.error('Error updating status:', error);
          // Tetap load bookings meski update status gagal
          this.loadBookings();
        }
      });
  }

  doRefresh(event: RefresherCustomEvent) {
    // Update semua status terlebih dahulu
    this.http.get<{success: boolean, message: string, data?: any}>(`${environment.apiUrl}/api/booking.php?action=update_all_status`)
      .subscribe({
        next: (response) => {
          console.log('Status update response:', response);
          if (response.success && response.data) {
            console.log(`Updated ${response.data.updated} booking(s)`);
          }
          // Setelah update status, load ulang bookings
          this.loadBookings();
          setTimeout(() => {
            event.target.complete();
          }, 1000);
        },
        error: (error) => {
          console.error('Error updating status:', error);
          // Tetap load bookings meski update status gagal
          this.loadBookings();
          setTimeout(() => {
            event.target.complete();
          }, 1000);
        }
      });
  }

  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'booked': 'Terbooking',
      'in_progress': 'Sedang Berlangsung',
      'completed': 'Selesai'
    };
    return labels[status] || status;
  }

  getStatusColor(status: string): string {
    const colors: { [key: string]: string } = {
      'booked': 'primary',
      'in_progress': 'warning',
      'completed': 'success'
    };
    return colors[status] || 'medium';
  }
  
  getEstimatedEndTime(booking: Booking): string {
    if (booking.status === 'completed') {
      return 'Selesai';
    }
    
    const duration = this.serviceDurations[booking.layanan_id] || 60;
    const [hours, minutes] = booking.waktu.split(':').map(Number);
    const startTime = new Date();
    startTime.setHours(hours, minutes, 0, 0);
    
    const endTime = new Date(startTime.getTime() + duration * 60000);
    const endHours = endTime.getHours().toString().padStart(2, '0');
    const endMinutes = endTime.getMinutes().toString().padStart(2, '0');
    
    return `${endHours}:${endMinutes}`;
  }

  formatDate(dateString: string): string {
    if (!dateString) return '';
    
    const date = new Date(dateString);
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 
                    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    
    const day = days[date.getDay()];
    const dateNum = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    
    return `${day}, ${dateNum} ${month} ${year}`;
  }

  formatDateTime(dateString: string): string {
    if (!dateString) return '';
    
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) {
      return 'Baru saja';
    } else if (diffMins < 60) {
      return `${diffMins} menit yang lalu`;
    } else if (diffHours < 24) {
      return `${diffHours} jam yang lalu`;
    } else if (diffDays === 1) {
      return 'Kemarin';
    } else if (diffDays < 7) {
      return `${diffDays} hari yang lalu`;
    } else {
      return this.formatDate(dateString);
    }
  }

  async showErrorAlert(message: string) {
    const alert = await this.alertController.create({
      header: 'Error',
      message: message,
      buttons: ['OK']
    });
    await alert.present();
  }
}


