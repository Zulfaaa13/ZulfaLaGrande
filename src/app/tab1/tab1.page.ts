import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { register } from 'swiper/element/bundle';
import { AuthService, User } from '../services/auth.service';
import { PopoverController } from '@ionic/angular';

register();

interface Banner {
  id: number;
  image: string;
  title: string;
  subtitle: string;
}

interface Category {
  id: number;
  name: string;
  icon: string;
  route?: string;
}

interface GalleryImage {
  id: number;
  src: string;
  alt: string;
  category: 'salon' | 'customer';
  title?: string;
  description?: string;
  likes: number;
  rating: number;
  isLiked: boolean;
}

interface Testimonial {
  id: number;
  customerName: string;
  customerPhoto?: string;
  service: string;
  rating: number;
  review: string;
  date: string;
}

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  standalone: false,
})
export class Tab1Page implements OnInit {
  user: User | null = null;

  constructor(
    public authService: AuthService,
    private popoverController: PopoverController,
    private router: Router
  ) { }

  ngOnInit() {
    this.authService.user$.subscribe(user => {
      this.user = user;
    });
  }
  banners: Banner[] = [
    {
      id: 1,
      image: 'assets/images/gallery/salon-1.jpg',
      title: 'Zulfa La Grande',
      subtitle: 'Temukan kecantikan sejatimu'
    },
    {
      id: 2,
      image: 'assets/images/gallery/customer-4.jpg',
      title: 'Promo Spesial',
      subtitle: 'Diskon 20% untuk Member Baru'
    }
  ];

  categories: Category[] = [
    { id: 1, name: 'Haircut', icon: 'cut-outline' },
    { id: 2, name: 'Coloring', icon: 'color-palette-outline' },
    { id: 3, name: 'Treatment', icon: 'sparkles-outline' },
    { id: 4, name: 'Spa', icon: 'water-outline' },
    { id: 5, name: 'Makeup', icon: 'brush-outline' }
  ];

  galleryImages: GalleryImage[] = [
    // Salon Images
    {
      id: 1,
      src: 'assets/images/gallery/salon-1.jpg',
      alt: 'Interior Salon',
      category: 'salon',
      title: 'Interior Modern',
      description: 'Interior salon yang modern dan nyaman',
      likes: 125,
      rating: 4.8,
      isLiked: false
    },
    {
      id: 3,
      src: 'assets/images/gallery/salon-2.jpg',
      alt: 'Area Perawatan',
      category: 'salon',
      title: 'Area Perawatan',
      description: 'Ruang perawatan yang bersih dan profesional',
      likes: 98,
      rating: 4.7,
      isLiked: false
    },
    {
      id: 5,
      src: 'assets/images/gallery/salon-3.jpg',
      alt: 'Reception Area',
      category: 'salon',
      title: 'Reception Area',
      description: 'Area resepsionis yang welcoming',
      likes: 87,
      rating: 4.6,
      isLiked: false
    },
    {
      id: 8,
      src: 'assets/images/gallery/salon-4.jpg',
      alt: 'Styling Station',
      category: 'salon',
      title: 'Styling Station',
      description: 'Stasiun styling dengan peralatan lengkap',
      likes: 112,
      rating: 4.9,
      isLiked: false
    },
    {
      id: 10,
      src: 'assets/images/gallery/salon-5.jpg',
      alt: 'Waiting Area',
      category: 'salon',
      title: 'Waiting Area',
      description: 'Area tunggu yang nyaman untuk pelanggan',
      likes: 76,
      rating: 4.5,
      isLiked: false
    },
    {
      id: 12,
      src: 'assets/images/gallery/salon-6.jpg',
      alt: 'Treatment Room',
      category: 'salon',
      title: 'Ruang Perawatan',
      description: 'Ruang perawatan khusus dengan fasilitas lengkap',
      likes: 134,
      rating: 4.8,
      isLiked: false
    },
    // Customer Images
    {
      id: 2,
      src: 'assets/images/gallery/customer-1.jpg',
      alt: 'Hasil Haircut',
      category: 'customer',
      title: 'Haircut & Styling',
      description: 'Hasil potong rambut dan styling yang rapi',
      likes: 256,
      rating: 4.9,
      isLiked: false
    },
    {
      id: 4,
      src: 'assets/images/gallery/customer-2.jpg',
      alt: 'Hair Coloring',
      category: 'customer',
      title: 'Hair Coloring',
      description: 'Pewarnaan rambut dengan hasil yang memukau',
      likes: 312,
      rating: 5.0,
      isLiked: false
    },
    {
      id: 6,
      src: 'assets/images/gallery/customer-3.jpg',
      alt: 'Hair Treatment',
      category: 'customer',
      title: 'Hair Treatment',
      description: 'Perawatan rambut untuk kesehatan dan kilau',
      likes: 189,
      rating: 4.7,
      isLiked: false
    },
    {
      id: 7,
      src: 'assets/images/gallery/customer-4.jpg',
      alt: 'Bridal Makeup',
      category: 'customer',
      title: 'Bridal Makeup',
      description: 'Makeup pengantin yang elegan dan natural',
      likes: 445,
      rating: 5.0,
      isLiked: false
    },
    {
      id: 9,
      src: 'assets/images/gallery/customer-5.jpg',
      alt: 'Hair Extension',
      category: 'customer',
      title: 'Hair Extension',
      description: 'Penambahan panjang rambut yang natural',
      likes: 278,
      rating: 4.8,
      isLiked: false
    },
    {
      id: 11,
      src: 'assets/images/gallery/customer-6.jpg',
      alt: 'Hair Rebonding',
      category: 'customer',
      title: 'Hair Rebonding',
      description: 'Pelurusan rambut dengan hasil yang halus',
      likes: 201,
      rating: 4.6,
      isLiked: false
    },
    {
      id: 13,
      src: 'assets/images/gallery/customer-7.jpg',
      alt: 'Hair Perm',
      category: 'customer',
      title: 'Hair Perm',
      description: 'Pengeritingan rambut dengan teknik modern',
      likes: 167,
      rating: 4.7,
      isLiked: false
    },
    {
      id: 14,
      src: 'assets/images/gallery/customer-8.jpg',
      alt: 'Hair Highlight',
      category: 'customer',
      title: 'Hair Highlight',
      description: 'Highlight rambut dengan warna yang menarik',
      likes: 223,
      rating: 4.8,
      isLiked: false
    }
  ];

  selectedCategory: 'all' | 'salon' | 'customer' = 'all';

  testimonials: Testimonial[] = [
    {
      id: 1,
      customerName: 'Aurora Calista Maheswari',
      customerPhoto: 'assets/images/testimonials/customer-1.jpg',
      service: 'Hair Coloring & Treatment',
      rating: 5.0,
      review: 'Pelayanan sangat memuaskan! Stylist-nya profesional dan ramah. Hasil hair coloring-nya sesuai dengan yang saya inginkan. Pasti akan kembali lagi!',
      date: '2 hari yang lalu'
    },
    {
      id: 2,
      customerName: 'Freya Adeeva Shanum',
      customerPhoto: 'assets/images/testimonials/customer-2.jpg',
      service: 'Bridal Makeup',
      rating: 5.0,
      review: 'Makeup untuk hari pernikahan saya sangat sempurna! Natural tapi tetap glamour. Tim Zulfa La Grande sangat detail dan sabar. Terima kasih banyak!',
      date: '1 minggu yang lalu'
    },
    {
      id: 3,
      customerName: 'Kiara Arabella Lovata',
      customerPhoto: 'assets/images/testimonials/customer-3.jpg',
      service: 'Hair Rebonding',
      rating: 4.8,
      review: 'Rambut saya jadi sangat halus dan lurus setelah rebonding. Produk yang digunakan berkualitas tinggi dan tidak merusak rambut. Recommended!',
      date: '3 hari yang lalu'
    },
    {
      id: 4,
      customerName: 'Mikha Aylin Chandrawinata',
      customerPhoto: 'assets/images/testimonials/customer-4.jpg',
      service: 'Haircut & Styling',
      rating: 4.9,
      review: 'Potongan rambutnya sangat rapi dan sesuai dengan bentuk wajah saya. Stylist memberikan saran yang tepat. Sangat puas dengan hasilnya!',
      date: '5 hari yang lalu'
    },
    {
      id: 5,
      customerName: 'Qiana Zafirah Elvaretta',
      customerPhoto: 'assets/images/testimonials/customer-5.jpg',
      service: 'Hair Extension',
      rating: 4.7,
      review: 'Hair extension-nya terlihat sangat natural! Tidak ada yang tahu kalau itu extension. Prosesnya cepat dan hasilnya memuaskan.',
      date: '1 minggu yang lalu'
    },
    {
      id: 6,
      customerName: 'Safira Kirana Azzahra',
      customerPhoto: 'assets/images/testimonials/customer-6.jpg',
      service: 'Facial Treatment',
      rating: 4.8,
      review: 'Facial treatment-nya sangat menyegarkan! Kulit wajah jadi lebih bersih dan glowing. Pelayanannya juga sangat nyaman dan profesional.',
      date: '4 hari yang lalu'
    }
  ];



  get filteredImages(): GalleryImage[] {
    if (this.selectedCategory === 'all') {
      return this.galleryImages;
    }
    return this.galleryImages.filter(img => img.category === this.selectedCategory);
  }

  onImageError(event: any) {
    // Fallback jika gambar tidak ditemukan
    event.target.src = 'assets/icon/favicon.png';
  }

  toggleLike(image: GalleryImage) {
    image.isLiked = !image.isLiked;
    if (image.isLiked) {
      image.likes++;
    } else {
      image.likes--;
    }
  }

  getStars(rating: number): number[] {
    return Array(5).fill(0).map((_, i) => i < Math.floor(rating) ? 1 : (i < rating ? 0.5 : 0));
  }

  onTestimonialImageError(event: any) {
    // Fallback jika foto customer tidak ditemukan
    event.target.src = 'assets/icon/favicon.png';
  }

  navigateToServices(categoryId: number) {
    this.router.navigate(['/tabs/tab2'], {
      queryParams: { category: categoryId }
    });
  }

  async logout() {
    this.authService.logout();
    const popover = await this.popoverController.getTop();
    if (popover) {
      popover.dismiss();
    }
  }
}
