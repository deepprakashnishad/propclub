import { Component, Optional } from '@angular/core'; 
import { MatDialogRef } from '@angular/material/dialog'; 
import { Router, ActivatedRoute } from '@angular/router';
import { FormsModule} from '@angular/forms';
import { WebsiteGeneratorService } from '../website-generator.service';
import { NotifierService } from './../../../services/notifier.service';
import { SharedModule } from '../../../shared.module';
import { MaterialModules } from './../../../../material.module';

@Component({ 
	selector: 'app-create-business-dialog',
	imports: [MaterialModules, SharedModule, FormsModule],
	standalone: true, 
	templateUrl: './create-business-dialog.component.html', 
	styleUrls: ['./create-business-dialog.component.scss'] 
}) export class CreateBusinessDialogComponent { 
	bn: string = ''; 
	sd: string = ''; 
	tagline: string = '';
	desc: string = '';
	loading = false; 
	error: string = '';
	subdomainManuallyEdited: boolean = false;

	redirectTo: string;

	category: string;

	websiteCategories = [
	    {
	      value: 'resume_portfolio',
	      display: 'Personal Resume / Portfolio',
	      icon: 'person',
	      tooltip: 'Ideal for freelancers and job seekers to showcase skills and projects'
	    },
	    {
	      value: 'business_catalog',
	      display: 'Business Showcase / Catalog',
	      icon: 'storefront',
	      tooltip: 'Showcase your services, products, or work samples as a small business owner'
	    },
	    {
	      value: 'landing_page',
	      display: 'Landing Page for Product or Service',
	      icon: 'rocket_launch',
	      tooltip: 'Promote a product or service with focused call-to-action'
	    },
	    {
	      value: 'blog',
	      display: 'Blog / Content Hub',
	      icon: 'rss_feed',
	      tooltip: 'Post articles or stories regularly for followers and readers'
	    },
	    {
	      value: 'restaurant',
	      display: 'Restaurant / Cafe Website',
	      icon: 'restaurant_menu',
	      tooltip: 'Display your menu, location, and contact info for customers'
	    },
	    {
	      value: 'event_website',
	      display: 'Event / Wedding Website',
	      icon: 'event',
	      tooltip: 'Create a digital invitation and gallery for weddings or parties'
	    },
	    {
	      value: 'catalog_contact',
	      display: 'E-commerce Lite / Catalog with Contact',
	      icon: 'shopping_bag',
	      tooltip: 'Showcase your products without full checkout system'
	    },
	    {
	      value: 'ngo_charity',
	      display: 'NGO / Charity Website',
	      icon: 'volunteer_activism',
	      tooltip: 'Raise awareness and donations for a cause'
	    },
	    {
	      value: 'training_course',
	      display: 'Coaching / Training / Course Website',
	      icon: 'school',
	      tooltip: 'Promote your coaching service or course enrollments'
	    },
	    {
	      value: 'real_estate',
	      display: 'Real Estate / Property Listings',
	      icon: 'apartment',
	      tooltip: 'List properties for rent or sale with pictures and contact details'
	    }
	  ];

	constructor( 
		private websiteService: WebsiteGeneratorService,
    	private notifier: NotifierService,
    	private router: Router,
    	private route: ActivatedRoute,
		@Optional() private dialogRef?: MatDialogRef<CreateBusinessDialogComponent>,
	) {}

	onBusinessNameChange(value: string) {
	  // Only auto-suggest if user hasn't typed into subdomain directly
	  if (!this.subdomainManuallyEdited) {
	    this.sd = this.slugify(value);
	    console.log(this.sd);
	  }
	}

	onSubdomainChange() {
	  this.subdomainManuallyEdited = true;
	}

	slugify(text: string): string {
	  return text
	    .toLowerCase()
	    .trim()
	    .replace(/[^a-z0-9]+/g, '-')     // Replace non-alphanumerics with hyphens
	    .replace(/^-+|-+$/g, '')         // Remove leading/trailing hyphens
	    .substring(0, 63);               // Limit to 63 characters
	}

	onSubmit() { 
		if (!this.validateFields()) {
			this.notifier.error("Please fill the form correctly");
			return;
		}

		this.loading = true;

		this.websiteService.createBusiness({ bn: this.bn, sd: this.sd, desc: this.desc }).subscribe(result=>{
			if(result.success){
				if(this.dialogRef){
					this.dialogRef.close({ success: true, data: result.data });	
				}else{
					this.route.queryParams.subscribe(params => {
				    const redirectTo = params['redirectTo'];
					    if (redirectTo) {
					      console.log('Redirect to:', redirectTo);
					      // You can store it for later use (like on form submit)
					      this.redirectTo = redirectTo;
					    }
					});
					this.router.navigate([this.redirectTo], {
						queryParams: {
							businessId: result.data.id
						}
					});
				}
				
			}else{
				if(this.dialogRef){
					this.dialogRef.close({ success: false });
				}else{
					this.notifier.error(result.msg)
				}			
			}			
		});
	}

	validateFields(): boolean {
	  this.error = '';

	  // Business name validation
	  if (!this.bn || this.bn.trim().length < 3) {
	    this.error = 'Business name must be at least 3 characters long.';
	    return false;
	  }

	  // Subdomain validation
	  const subdomainRegex = /^[a-z0-9]([-a-z0-9]*[a-z0-9])?$/;

	  if (!this.sd || this.sd.trim().length < 3) {
	    this.error = 'Subdomain must be at least 3 characters long.';
	    return false;
	  }

	  if (this.sd.length > 63) {
	    this.error = 'Subdomain cannot be more than 63 characters.';
	    return false;
	  }

	  if (!subdomainRegex.test(this.sd)) {
	    this.error =
	      'Subdomain must contain only lowercase letters, numbers, and hyphens. It cannot start or end with a hyphen.';
	    return false;
	  }

	  return true;
	}

	onCancel() { this.dialogRef.close(); } 
}