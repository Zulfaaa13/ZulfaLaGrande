import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ToastController } from '@ionic/angular';

@Component({
    selector: 'app-register',
    templateUrl: './register.page.html',
    styleUrls: ['./register.page.scss'],
    standalone: false
})
export class RegisterPage implements OnInit {
    fullName = '';
    email = '';
    phone = '';
    password = '';
    confirmPassword = '';
    isLoading = false;

    constructor(
        private authService: AuthService,
        private router: Router,
        private toastController: ToastController
    ) { }

    ngOnInit() { }

    async onRegister() {
        if (!this.fullName || !this.email || !this.password || !this.confirmPassword) {
            this.presentToast('Please fill all required fields.', 'warning');
            return;
        }

        if (this.password !== this.confirmPassword) {
            this.presentToast('Passwords do not match.', 'warning');
            return;
        }

        this.isLoading = true;
        const data = {
            full_name: this.fullName,
            email: this.email,
            phone_number: this.phone,
            password: this.password
        };

        this.authService.register(data).subscribe({
            next: async (res) => {
                this.isLoading = false;
                if (res.success) {
                    this.presentToast('Registration successful! Please login.', 'success');
                    this.router.navigate(['/login']);
                } else {
                    this.presentToast(res.message || 'Registration failed', 'danger');
                }
            },
            error: async (err) => {
                this.isLoading = false;
                this.presentToast('Connection error.', 'danger');
            }
        });
    }

    async presentToast(message: string, color: 'success' | 'danger' | 'warning') {
        const toast = await this.toastController.create({
            message,
            duration: 2000,
            color,
            position: 'top'
        });
        toast.present();
    }
}
