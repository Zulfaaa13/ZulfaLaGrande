import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AlertController, LoadingController } from '@ionic/angular';
import { environment } from '../../environments/environment';

interface Comment {
  id: number;
  userName: string;
  userPhoto?: string;
  comment: string;
  date: string;
}

interface Review {
  id: number;
  userName: string;
  userPhoto?: string;
  rating: number;
  review: string;
  date: string;
  comments: Comment[];
}

interface Service {
  id: number;
  name: string;
  description: string;
  price: string;
  icon: string;
  duration: string;
  image: string;
  category_id: number; // Kategori service
  reviews: Review[];
  averageRating: number;
  totalReviews: number;
}

interface Category {
  id: number;
  name: string;
  icon: string;
  description?: string;
}


import { Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  standalone: false,
})
export class Tab2Page implements OnInit {
  selectedService: Service | null = null;
  isModalOpen = false;
  newReview: { rating: number; review: string; userName: string } = {
    rating: 5,
    review: '',
    userName: ''
  };
  newComment: { [key: number]: string } = {};
  isLoadingReviews = false;

  // Filter kategori
  categories: Category[] = [];
  selectedCategory: number | 'all' = 'all';

  services: Service[] = [
    {
      id: 1,
      name: 'Haircut & Styling',
      description: 'Potong rambut dan styling profesional',
      price: 'Rp 75.000',
      icon: 'cut-outline',
      duration: '45 min',
      image: 'assets/images/services/haircut.jpg',
      category_id: 1, // Haircut
      reviews: [],
      averageRating: 0,
      totalReviews: 0
    },
    {
      id: 2,
      name: 'Hair Coloring',
      description: 'Pewarnaan rambut dengan produk premium',
      price: 'Rp 350.000',
      icon: 'color-palette-outline',
      duration: '2 jam',
      image: 'assets/images/services/hair-coloring.jpg',
      category_id: 2, // Coloring
      reviews: [],
      averageRating: 0,
      totalReviews: 0
    },
    {
      id: 3,
      name: 'Hair Treatment',
      description: 'Perawatan rambut untuk kesehatan rambut',
      price: 'Rp 150.000',
      icon: 'sparkles-outline',
      duration: '1 jam',
      image: 'assets/images/services/hair-treatment.jpg',
      category_id: 3, // Treatment
      reviews: [],
      averageRating: 0,
      totalReviews: 0
    },
    {
      id: 4,
      name: 'Hair Spa',
      description: 'Relaksasi dan perawatan rambut lengkap',
      price: 'Rp 200.000',
      icon: 'water-outline',
      duration: '1.5 jam',
      image: 'assets/images/services/hair-spa.jpg',
      category_id: 3, // Treatment
      reviews: [],
      averageRating: 0,
      totalReviews: 0
    },
    {
      id: 5,
      name: 'Hair Wash & Blow',
      description: 'Keramas dan blow dry profesional',
      price: 'Rp 60.000',
      icon: 'sunny-outline',
      duration: '30 min',
      image: 'assets/images/services/hair-wash.jpg',
      category_id: 1, // Haircut
      reviews: [],
      averageRating: 0,
      totalReviews: 0
    },
    {
      id: 6,
      name: 'Hair Extension',
      description: 'Penambahan panjang rambut',
      price: 'Rp 1.500.000',
      icon: 'layers-outline',
      duration: '3 jam',
      image: 'assets/images/services/hair-extension.jpg',
      category_id: 3, // Treatment
      reviews: [],
      averageRating: 0,
      totalReviews: 0
    },
    {
      id: 7,
      name: 'Manicure & Pedicure',
      description: 'Perawatan kuku tangan dan kaki',
      price: 'Rp 120.000',
      icon: 'hand-left-outline',
      duration: '1 jam',
      image: 'assets/images/services/manicure.jpg',
      category_id: 4, // Spa
      reviews: [],
      averageRating: 0,
      totalReviews: 0
    },
    {
      id: 8,
      name: 'Facial Treatment',
      description: 'Perawatan wajah untuk kulit sehat',
      price: 'Rp 250.000',
      icon: 'happy-outline',
      duration: '1.5 jam',
      image: 'assets/images/services/facial.jpg',
      category_id: 4, // Spa
      reviews: [],
      averageRating: 0,
      totalReviews: 0
    },
    {
      id: 9,
      name: 'Hair Rebonding',
      description: 'Pelurusan rambut permanen',
      price: 'Rp 800.000',
      icon: 'resize-outline',
      duration: '4 jam',
      image: 'assets/images/services/rebonding.jpg',
      category_id: 3, // Treatment
      reviews: [],
      averageRating: 0,
      totalReviews: 0
    },
    {
      id: 10,
      name: 'Hair Perm',
      description: 'Pengeritingan rambut profesional',
      price: 'Rp 500.000',
      icon: 'infinite-outline',
      duration: '3 jam',
      image: 'assets/images/services/hair-perm.jpg',
      category_id: 3, // Treatment
      reviews: [],
      averageRating: 0,
      totalReviews: 0
    },
    {
      id: 11,
      name: 'Bridal Makeup',
      description: 'Makeup pengantin profesional',
      price: 'Rp 1.200.000',
      icon: 'sparkles-outline',
      duration: '2.5 jam',
      image: 'assets/images/services/bridal-makeup.jpg',
      category_id: 5, // Makeup
      reviews: [],
      averageRating: 0,
      totalReviews: 0
    },
    {
      id: 12,
      name: 'Hair Highlight',
      description: 'Highlight rambut dengan teknik modern',
      price: 'Rp 400.000',
      icon: 'sunny-outline',
      duration: '2.5 jam',
      image: 'assets/images/services/highlight.jpg',
      category_id: 2, // Coloring
      reviews: [],
      averageRating: 0,
      totalReviews: 0
    }
  ];

  constructor(
    private http: HttpClient,
    private alertController: AlertController,
    private loadingController: LoadingController,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit() {
    // Load categories terlebih dahulu
    this.loadCategories();

    // Baca query params untuk set initial filter (dari Tab 1)
    this.route.queryParams.subscribe(params => {
      if (params['category']) {
        const categoryId = parseInt(params['category'], 10);
        if (!isNaN(categoryId)) {
          this.selectedCategory = categoryId;
        }
      }
    });

    // Load reviews untuk semua services saat component di-init
    this.loadAllReviews();
  }

  /**
   * Getter untuk filtered services berdasarkan kategori yang dipilih
   */
  get filteredServices(): Service[] {
    if (this.selectedCategory === 'all') {
      return this.services;
    }
    return this.services.filter(s => s.category_id === this.selectedCategory);
  }

  /**
   * Load categories dari API
   */
  async loadCategories() {
    try {
      const response: any = await this.http.get(
        `${environment.apiUrl}/api/categories.php`
      ).toPromise();

      if (response && response.success && response.data) {
        this.categories = response.data;
      }
    } catch (error) {
      console.error('Error loading categories:', error);
      // Jika error, gunakan kategori default
      this.categories = [
        { id: 1, name: 'Haircut', icon: 'cut-outline' },
        { id: 2, name: 'Coloring', icon: 'color-palette-outline' },
        { id: 3, name: 'Treatment', icon: 'sparkles-outline' },
        { id: 4, name: 'Spa', icon: 'water-outline' },
        { id: 5, name: 'Makeup', icon: 'brush-outline' }
      ];
    }
  }

  /**
   * Load reviews untuk semua services dari database
   */
  async loadAllReviews() {
    this.isLoadingReviews = true;

    try {
      // Load reviews untuk setiap service
      const promises = this.services.map(service =>
        this.loadReviewsForService(service.id)
      );

      await Promise.all(promises);
    } catch (error) {
      console.error('Error loading reviews:', error);
    } finally {
      this.isLoadingReviews = false;
    }
  }

  /**
   * Load reviews untuk service tertentu dari database
   */
  async loadReviewsForService(serviceId: number) {
    try {
      const response: any = await this.http.get(
        `${environment.apiUrl}/api/reviews.php?service_id=${serviceId}`
      ).toPromise();

      if (response && response.success && response.data) {
        const service = this.services.find(s => s.id === serviceId);
        if (service) {
          service.reviews = response.data;
          service.totalReviews = service.reviews.length;

          // Hitung average rating
          if (service.reviews.length > 0) {
            const totalRating = service.reviews.reduce((sum, r) => sum + r.rating, 0);
            service.averageRating = totalRating / service.reviews.length;
          } else {
            service.averageRating = 0;
          }
        }
      }
    } catch (error) {
      console.error(`Error loading reviews for service ${serviceId}:`, error);
      // Jika error, tetap set reviews kosong
      const service = this.services.find(s => s.id === serviceId);
      if (service) {
        service.reviews = [];
        service.totalReviews = 0;
        service.averageRating = 0;
      }
    }
  }

  async openReviewsModal(service: Service) {
    this.selectedService = service;
    this.isModalOpen = true;

    // Load reviews terbaru untuk service ini
    await this.loadReviewsForService(service.id);

    // Reset form review
    this.newReview = {
      rating: 5,
      review: '',
      userName: ''
    };
  }

  closeReviewsModal() {
    this.isModalOpen = false;
    this.selectedService = null;
    // Reset forms
    this.newReview = {
      rating: 5,
      review: '',
      userName: ''
    };
    this.newComment = {};
  }

  onImageError(event: any) {
    // Fallback jika gambar tidak ditemukan
    event.target.src = 'assets/icon/favicon.png';
  }

  getStars(rating: number): number[] {
    return Array(5).fill(0).map((_, i) => i < Math.floor(rating) ? 1 : (i < rating ? 0.5 : 0));
  }

  async submitReview() {
    if (!this.selectedService || !this.newReview.userName.trim() || !this.newReview.review.trim()) {
      return;
    }

    const loading = await this.loadingController.create({
      message: 'Mengirim review...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      const reviewData = {
        service_id: this.selectedService.id,
        user_name: this.newReview.userName.trim(),
        rating: this.newReview.rating,
        review: this.newReview.review.trim()
      };

      const response: any = await this.http.post(
        `${environment.apiUrl}/api/reviews.php`,
        reviewData
      ).toPromise();

      if (response && response.success && response.data) {
        // Reload reviews untuk service ini
        await this.loadReviewsForService(this.selectedService!.id);

        // Update selectedService dengan data terbaru
        const service = this.services.find(s => s.id === this.selectedService!.id);
        if (service) {
          this.selectedService = { ...service };
        }

        // Reset form
        this.newReview = {
          rating: 5,
          review: '',
          userName: ''
        };

        const alert = await this.alertController.create({
          header: 'Berhasil!',
          message: 'Review Anda telah berhasil dikirim.',
          buttons: ['OK']
        });
        await alert.present();
      } else {
        throw new Error(response?.message || 'Failed to submit review');
      }
    } catch (error: any) {
      console.error('Error submitting review:', error);
      const alert = await this.alertController.create({
        header: 'Error',
        message: error?.error?.message || 'Gagal mengirim review. Silakan coba lagi.',
        buttons: ['OK']
      });
      await alert.present();
    } finally {
      await loading.dismiss();
    }
  }

  async submitComment(review: Review) {
    if (!this.selectedService) return;

    const commentText = this.newComment[review.id];
    if (!commentText || !commentText.trim()) {
      return;
    }

    const loading = await this.loadingController.create({
      message: 'Mengirim komentar...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      const commentData = {
        action: 'comment',
        review_id: review.id,
        user_name: 'Anda',
        comment: commentText.trim()
      };

      const response: any = await this.http.post(
        `${environment.apiUrl}/api/reviews.php`,
        commentData
      ).toPromise();

      if (response && response.success && response.data) {
        // Reload reviews untuk service ini untuk mendapatkan comment terbaru
        await this.loadReviewsForService(this.selectedService.id);

        // Update selectedService dengan data terbaru
        const service = this.services.find(s => s.id === this.selectedService!.id);
        if (service) {
          this.selectedService = { ...service };
        }

        // Clear comment input
        this.newComment[review.id] = '';
      } else {
        throw new Error(response?.message || 'Failed to submit comment');
      }
    } catch (error: any) {
      console.error('Error submitting comment:', error);
      const alert = await this.alertController.create({
        header: 'Error',
        message: error?.error?.message || 'Gagal mengirim komentar. Silakan coba lagi.',
        buttons: ['OK']
      });
      await alert.present();
    } finally {
      await loading.dismiss();
    }
  }

  setRating(rating: number) {
    this.newReview.rating = rating;
  }

  bookService(service: Service) {
    this.router.navigate(['/tabs/tab3'], {
      queryParams: { service_id: service.id }
    });
  }
}
