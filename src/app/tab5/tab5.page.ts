import { Component } from '@angular/core';

@Component({
  selector: 'app-tab5',
  templateUrl: 'tab5.page.html',
  styleUrls: ['tab5.page.scss'],
  standalone: false,
})
export class Tab5Page {
  salonInfo = {
    name: 'Zulfa La Grande',
    tagline: 'Temukan Kecantikanmu Bersama Kami',
    description: 'Zulfa La Grande adalah salon kecantikan profesional yang menyediakan berbagai layanan perawatan rambut, wajah, dan kuku dengan kualitas terbaik dan pelayanan yang memuaskan.',
    vision: 'Menjadi salon kecantikan terdepan yang memberikan pengalaman perawatan terbaik dengan kualitas profesional dan pelayanan yang memuaskan bagi setiap pelanggan.',
    mission: [
      'Menyediakan layanan perawatan kecantikan dengan standar kualitas tertinggi',
      'Menggunakan produk premium dan teknologi terkini dalam setiap perawatan',
      'Memberikan pelayanan yang ramah, profesional, dan memuaskan',
      'Menciptakan lingkungan yang nyaman dan bersih untuk kenyamanan pelanggan',
      'Terus berinovasi dan mengembangkan layanan sesuai kebutuhan pelanggan'
    ],
    address: 'Jl. Contoh No. 123, Kota Anda',
    phone: '+62 812-3456-7890',
    email: 'info@zulfalagrande.com',
    hours: {
      weekdays: '09:00 - 20:00',
      weekend: '10:00 - 18:00'
    },
    socialMedia: {
      instagram: '@zulfalagrande',
      facebook: 'Zulfa La Grande',
      whatsapp: '+62 812-3456-7890'
    }
  };

  employees = [
    {
      id: 1,
      name: 'Zulfa Agustin',
      position: 'Owner & Senior Hair Stylist',
      experience: '10 tahun',
      specialization: ['Haircut & Styling', 'Hair Coloring', 'Hair Extension'],
      bio: 'Pemilik salon dengan pengalaman lebih dari 10 tahun di industri kecantikan. Spesialis dalam potong rambut modern dan pewarnaan rambut.',
      image: 'person-circle-outline',
      imageUrl: 'assets/images/zulfaagustin.jpeg', 
      skills: ['Expert Hair Cutting', 'Color Specialist', 'Extension Expert']
    },
    {
      id: 2,
      name: 'Chelsea Adine Keisha',
      position: 'Senior Hair Stylist',
      experience: '8 tahun',
      specialization: ['Hair Treatment', 'Hair Spa', 'Hair Rebonding'],
      bio: 'Ahli dalam perawatan rambut dan treatment. Menguasai berbagai teknik perawatan rambut untuk hasil yang maksimal.',
      image: 'person-circle-outline',
      imageUrl: 'assets/images/Chelsea Adine Keisha.jpg',
      skills: ['Hair Treatment Expert', 'Spa Specialist', 'Rebonding Master']
    },
    {
      id: 3,
      name: 'Dionne Alice Kayona',
      position: 'Makeup Artist',
      experience: '6 tahun',
      specialization: ['Bridal Makeup', 'Facial Treatment', 'Makeup Tutorial'],
      bio: 'Makeup artist profesional dengan spesialisasi bridal makeup. Telah menangani ratusan acara pernikahan dan event penting.',
      image: 'person-circle-outline',
      imageUrl: 'assets/images/Dionne Alice Kayona.jpg',
      skills: ['Bridal Makeup', 'Facial Expert', 'Beauty Consultant']
    },
    {
      id: 4,
      name: 'Fatin Colleen Delisia',
      position: 'Nail Specialist',
      experience: '5 tahun',
      specialization: ['Manicure & Pedicure', 'Nail Art', 'Nail Extension'],
      bio: 'Spesialis perawatan kuku dengan keahlian dalam nail art. Menciptakan desain kuku yang unik dan menarik.',
      image: 'person-circle-outline',
      imageUrl: 'assets/images/Fatin Colleen Delisia.jpg',
      skills: ['Nail Art Expert', 'Manicure Specialist', 'Design Creative']
    },
    {
      id: 5,
      name: 'Mona Mirabelle',
      position: 'Hair Stylist',
      experience: '4 tahun',
      specialization: ['Hair Wash & Blow', 'Hair Highlight', 'Hair Perm'],
      bio: 'Stylist muda yang energik dengan keahlian dalam styling rambut sehari-hari dan perawatan rambut modern.',
      image: 'person-circle-outline',
      imageUrl: 'assets/images/Mona Mirabelle.jpg',
      skills: ['Blow Dry Expert', 'Highlight Specialist', 'Styling Creative']
    },
    {
      id: 6,
      name: 'Leta Nayara Zelia',
      position: 'Beauty Therapist',
      experience: '7 tahun',
      specialization: ['Facial Treatment', 'Hair Spa', 'Beauty Consultation'],
      bio: 'Terapis kecantikan berpengalaman dengan fokus pada perawatan wajah dan konsultasi kecantikan personal.',
      image: 'person-circle-outline',
      imageUrl: 'assets/images/Leta Nayara Zelia.jpg',
      skills: ['Facial Expert', 'Spa Therapist', 'Beauty Advisor']
    }
  ];

  constructor() {}

  openMap() {
    // TODO: Implement map opening
    console.log('Opening map...');
  }

  callPhone() {
    window.location.href = `tel:${this.salonInfo.phone}`;
  }

  sendEmail() {
    window.location.href = `mailto:${this.salonInfo.email}`;
  }

  openWhatsApp() {
    window.open(`https://wa.me/${this.salonInfo.phone.replace(/\D/g, '')}`, '_blank');
  }
}

