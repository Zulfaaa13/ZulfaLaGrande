import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ToastController } from '@ionic/angular';

@Component({
    selector: 'app-login',
    templateUrl: './login.page.html',
    styleUrls: ['./login.page.scss'],
    standalone: false
})
export class LoginPage implements OnInit {
    email = '';
    password = '';
    isLoading = false;

    constructor(
        private authService: AuthService,
        private router: Router,
        private toastController: ToastController
    ) { }

    ngOnInit() {
        if (this.authService.isAuthenticated()) {
            this.router.navigate(['/tabs/tab1']);
        }
    }

    async onLogin() {
        if (!this.email || !this.password) {
            this.presentToast('Please enter email and password.', 'warning');
            return;
        }

        this.isLoading = true;
        this.authService.login({ email: this.email, password: this.password }).subscribe({
            next: async (res) => {
                this.isLoading = false;
                if (res.success) {
                    this.presentToast('Welcome back!', 'success');
                    this.router.navigate(['/tabs/tab1']);
                } else {
                    this.presentToast(res.message || 'Login failed', 'danger');
                }
            },
            error: async (err) => {
                this.isLoading = false;
                this.presentToast('Connection error. Please check your internet.', 'danger');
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
