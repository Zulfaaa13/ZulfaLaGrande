import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, from } from 'rxjs';
import { map, switchMap, tap } from 'rxjs/operators';
import { Router } from '@angular/router';

export interface User {
    id: number;
    full_name: string;
    email: string;
    phone_number: string;
    avatar_url?: string;
    role: 'user' | 'admin';
}

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    // Update this URL to match your XAMPP setup
    private apiUrl = 'https://zulfalagrande.rplbc-23.com/zulfa-booking-api/api/auth.php';

    private userSubject = new BehaviorSubject<User | null>(null);
    user$ = this.userSubject.asObservable();

    constructor(private http: HttpClient, private router: Router) {
        this.loadUser();
    }

    private loadUser() {
        const user = localStorage.getItem('user');
        if (user) {
            this.userSubject.next(JSON.parse(user));
        }
    }

    get currentUserValue(): User | null {
        return this.userSubject.value;
    }

    register(data: any): Observable<any> {
        return this.http.post(`${this.apiUrl}?action=register`, data);
    }

    login(data: any): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}?action=login`, data).pipe(
            tap(response => {
                if (response.success && response.data) {
                    localStorage.setItem('user', JSON.stringify(response.data));
                    this.userSubject.next(response.data);
                }
            })
        );
    }

    updateProfile(data: any): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}?action=update_profile`, data).pipe(
            tap(response => {
                if (response.success && response.data) {
                    localStorage.setItem('user', JSON.stringify(response.data));
                    this.userSubject.next(response.data);
                }
            })
        );
    }

    uploadAvatar(userId: number, file: File): Observable<any> {
        const formData = new FormData();
        formData.append('id', userId.toString());
        formData.append('avatar', file);

        return this.http.post<any>(`${this.apiUrl}?action=upload_avatar`, formData).pipe(
            tap(response => {
                if (response.success && response.data) {
                    localStorage.setItem('user', JSON.stringify(response.data));
                    this.userSubject.next(response.data);
                }
            })
        );
    }

    logout() {
        localStorage.removeItem('user');
        this.userSubject.next(null);
        this.router.navigate(['/login']);
    }

    isAuthenticated(): boolean {
        return !!this.userSubject.value;
    }
}
