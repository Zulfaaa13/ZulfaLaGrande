import { Component, OnInit } from '@angular/core';
import { AuthService, User } from '../services/auth.service';
import { ToastController, NavController } from '@ionic/angular';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: false
})
export class ProfilePage implements OnInit {
  user: User | null = null;
  isLoading = false;

  constructor(
    private authService: AuthService,
    private toastController: ToastController,
    private navCtrl: NavController
  ) { }

  ngOnInit() {
    this.authService.user$.subscribe(user => {
      if (user) {
        this.user = { ...user }; // Clone to avoid direct mutation
      } else {
        this.navCtrl.navigateRoot('/login');
      }
    });
  }

  async onSave() {
    if (!this.user) return;

    this.isLoading = true;
    this.authService.updateProfile(this.user).subscribe({
      next: async (res) => {
        this.isLoading = false;
        if (res.success) {
          this.presentToast('Profile updated successfully!', 'success');
        } else {
          this.presentToast(res.message || 'Update failed', 'danger');
        }
      },
      error: async (err) => {
        this.isLoading = false;
        this.presentToast('Connection error.', 'danger');
      }
    });
  }

  triggerFileInput() {
    const fileInput = document.getElementById('avatar-input') as HTMLElement;
    fileInput.click();
  }

  onFileSelected(event: any) {
    const file: File = event.target.files[0];
    if (file && this.user) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        this.presentToast('Image size too large (max 5MB)', 'danger');
        return;
      }

      this.isLoading = true;
      this.authService.uploadAvatar(this.user.id, file).subscribe({
        next: (res) => {
          this.isLoading = false;
          if (res.success) {
            this.presentToast('Avatar updated!', 'success');
          } else {
            this.presentToast(res.message || 'Upload failed', 'danger');
          }
        },
        error: (err) => {
          this.isLoading = false;
          this.presentToast('Upload error', 'danger');
        }
      });
    }
  }

  onLogout() {
    this.authService.logout();
  }

  onBack() {
    this.navCtrl.back();
  }

  async presentToast(message: string, color: 'success' | 'danger') {
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      color,
      position: 'top'
    });
    toast.present();
  }
}
