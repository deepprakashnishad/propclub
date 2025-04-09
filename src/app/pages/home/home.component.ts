import { Component } from '@angular/core';
import { MaterialModules } from './../../../material.module';
import { NgFor, CommonModule } from '@angular/common';
import { CarouselModule } from 'ngx-owl-carousel-o';


@Component({
  selector: 'app-home',
  standalone: true,
  imports: [MaterialModules, NgFor, CommonModule, CarouselModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent {
  features = [
    { icon: 'group', title: 'Join the Club', description: 'Register with just Rs. 250 and get lifetime access.' },
    { icon: 'trending_up', title: 'Earn Commissions', description: 'Earn 1% commission on every closed deal.' },
    { icon: 'people', title: 'Refer & Earn', description: 'Invite friends and earn commissions on their sales too.' }
  ];

  slides = [
    { image: 'assets/images/carousel/img1.jpeg', title: 'Luxury Villa', description: 'A beautiful villa with modern amenities.' },
    // { image: 'assets/images/carousel/img2.webp', title: 'Urban Apartment', description: 'An elegant apartment in the heart of the city.' },
    // { image: 'assets/images/carousel/img3.jpeg', title: 'Property Loans', description: 'Loans facility available against properties.' },
    { image: 'assets/images/carousel/img4.jpeg', title: 'Residential & Commercial Plots', description:'' },
    { image: 'assets/images/carousel/img5.jpeg', title: 'Loan Approval', description: 'We assist you to get loans against the property.' },
    // { image: 'assets/images/carousel/img6.jpeg', title: 'Beach House', description: 'Enjoy the sunset with this amazing beachfront property.' },
    { image: 'assets/images/carousel/img7.webp', title: 'High Returns', description: 'Good capital gains on properties.' }
  ];

  customOptions = {
    loop: true,
    autoplay: true,
    autoplayTimeout: 3000,
    dots: true,
    nav: false,
    responsive: {
      0: { items: 1 },
      600: { items: 1 },
      1000: { items: 1 }
    }
  };

  currentSlide = 0;

  nextSlide() {
    this.currentSlide = (this.currentSlide + 1) % this.slides.length;
  }

  prevSlide() {
    this.currentSlide = (this.currentSlide - 1 + this.slides.length) % this.slides.length;
  }
}
