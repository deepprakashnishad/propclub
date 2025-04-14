import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, FormsModule } from '@angular/forms';
import { AuthenticationService } from './../../../services/auth-services/authentication.service';
import { Router } from '@angular/router';
import { NotifierService } from './../../../services/notifier.service';
import { WebsiteGeneratorService } from '../website-generator.service';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
import { MatRadioModule } from '@angular/material/radio';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ThemePalette } from '@angular/material/core';

@Component({
  selector: 'app-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatInputModule,
    MatButtonModule,
    MatCardModule,
    MatSelectModule,
    MatRadioModule,
    MatIconModule,
    MatToolbarModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './form.component.html',
  styleUrls: ['./form.component.scss']
})
export class FormComponent {
  private fb = inject(FormBuilder);
  audience: string;
  websiteForm = this.fb.group({
    businessName: ['', [Validators.required, Validators.minLength(3)]],
    tagline: ['', Validators.maxLength(100)],
    category: ['business', Validators.required],
    tone: ['friendly', Validators.required],
    theme: ['minimalist', Validators.required],
    audience: [],
    primaryColor: ['#3f51b5'],
    secondaryColor: ['#ff4081'],
    accentColor: ['#ff4081'],
    // layoutType: ['standard'],
    // contactEmail: ['', Validators.email]
  });

  websiteThemes: any = [
    {value: "minimalist", viewValue: "Minimalist"},
    {value: "ecommerce", viewValue: "Ecommerce"},
    {value: "portfolio", viewValue: "Portfolio"},
    {value: "blog", viewValue: "Blog"},
    {value: "fashion_beauty", viewValue: "Fashion and beauty"},
    {value: "news_business", viewValue: "News and business"},
    {value: "sports_wellness", viewValue: "Sports and wellness"},
    {value: "podcast", viewValue: "Podcast"},
  ];

  themes: any[] = [
    { id: 'material-light', name: 'Material Light', colors: ['#3f51b5', '#ff4081'] },
    { id: 'material-dark', name: 'Material Dark', colors: ['#673ab7', '#00bcd4'] },
    { id: 'modern-blue', name: 'Modern Blue', colors: ['#2196f3', '#4caf50'] },
    { id: 'warm-red', name: 'Warm Red', colors: ['#f44336', '#ff9800'] }
  ];

  categories = [
    { value: 'business', viewValue: 'Business' },
    { value: 'portfolio', viewValue: 'Portfolio' },
    { value: 'blog', viewValue: 'Blog' },
    { value: 'ecommerce', viewValue: 'E-commerce' }
  ];

  tones = [
    { value: 'friendly', viewValue: 'Friendly' },
    { value: 'professional', viewValue: 'Professional' },
    { value: 'bold', viewValue: 'Bold' },
    { value: 'earty_serene', viewValue: 'Earthy & Serene' }
  ];

  layoutTypes = [
    { value: 'standard', viewValue: 'Standard' },
    { value: 'centered', viewValue: 'Centered' },
    { value: 'full-width', viewValue: 'Full Width' }
  ];

  selectedTheme: any = null;
  isLoading = false;
  primaryPalette: ThemePalette = 'primary';
  accentPalette: ThemePalette = 'accent';
  customAudienceEnabled:boolean = false;
  customAudience: string;

  constructor(
    private builderService: WebsiteGeneratorService,
    private authService: AuthenticationService,
    private notifier: NotifierService,
    private router: Router
  ) {}

  selectTheme(theme: any) {
    this.selectedTheme = theme;
    this.websiteForm.patchValue({
      primaryColor: theme.colors[0],
      secondaryColor: theme.colors[1],
      accentColor: theme.colors[2]
    });
  }

  onAudienceChange(event){
    this.audience = event;
  }

  onSubmit() {
    if (this.websiteForm.invalid || !this.selectedTheme) return;

    this.isLoading = true;
    const formData = {
      ...this.websiteForm.value,
      theme: this.selectedTheme.id
    };

    formData['audience'] = this.audience;
    
    this.builderService.createBusiness(formData).subscribe({
      next: (response) => {
        this.isLoading = false;
        if(response.success){
          this.notifier.success("Website created successfully");
          this.authService.saveJsonInLocaLStorage("selected-site", response.data);
          this.router.navigate(['/website/list-template'], {
            queryParams: {businessId: response.data.id}
          })
        }else{
          this.notifier.error(response.msg);
        }
      },
      error: (err) => {
        console.error('Error generating website:', err);
        this.notifier.error("Error generating website");
        this.isLoading = false;
      }
    });
  }

  downloadWebsite(url: string) {
    window.open(url, '_blank');
  }

  get businessName() {
    return this.websiteForm.get('businessName');
  }

  get subdomain() {
    return this.websiteForm.get('subdomain');
  }

  get contactEmail() {
    return this.websiteForm.get('contactEmail');
  }

  generateColorUsingAI(){
    var colorScheme = this.builderService.generateColorScheme(this.websiteForm.get('primaryColor').value);
    this.websiteForm.patchValue({
      primaryColor: colorScheme.primary,
      secondaryColor: colorScheme.secondary,
      accentColor: colorScheme.accent
    });
  }
}