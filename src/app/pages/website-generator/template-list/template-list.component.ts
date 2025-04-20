import { Component, OnInit, ViewChild } from '@angular/core'; 
import { HttpClient } from '@angular/common/http'; 
import { MatPaginator, PageEvent } from '@angular/material/paginator'; 
import { MatTableDataSource } from '@angular/material/table';
import {Router, RoutesRecognized, ActivatedRoute} from '@angular/router';
import { MaterialModules } from './../../../../material.module';
import { WebsiteGeneratorService } from './../website-generator.service';
import { NotifierService } from './../../../services/notifier.service';
import { AuthenticationService } from './../../../services/auth-services/authentication.service';
import { SharedModule } from '../../../shared.module';
import { WebsiteTemplate } from './../website-template';

@Component({ 
	selector: 'app-template-list', 
	standalone: true,
	imports: [MaterialModules, SharedModule],
	templateUrl: './template-list.component.html', 
	styleUrls: ['./template-list.component.scss'] 
}) 
export class TemplateListComponent implements OnInit { 
	displayedColumns: string[] = ['name', 'pagePath', 'actions']; 
	dataSource = new MatTableDataSource<any>([]); 
	templates: Array<WebsiteTemplate> = [];
	loading = true;
	limit: number = 3; offset: number = 0; totalCount: number = 0;
	viewType: string = "tile";
	searchTerm: string;

	selectedCategory: string = '';

	businessId: string;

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

	@ViewChild(MatPaginator) paginator!: MatPaginator;

	constructor(
		private notifier: NotifierService,
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private websiteService: WebsiteGeneratorService,
		private authService: AuthenticationService
	) {
		
	}

	ngOnInit(): void { 
		
	}

	ngAfterViewInit(){
		console.log('ActivatedRoute snapshot:', this.activatedRoute.snapshot.queryParams);
		
		this.activatedRoute?.queryParams?.subscribe(params=>{
			this.businessId = params['businessId'];
			console.log('ActivatedRoute in ngOnInit:', this.businessId);
		})
		this.fetchTemplates(); 
	}

	get filteredTemplates() {
		if(this.searchTerm){
			return this.templates.filter(t =>
		      t.name.toLowerCase().includes(this.searchTerm.toLowerCase())
		    );
		}else{
			return this.templates;
		}
	    
	}

	fetchTemplates(): void {
		this.loading = true; 
		this.websiteService?.listTemplates(this.limit, this.offset).subscribe(result => {
			if(result.success){
				this.templates.push(...result.templates);
				this.dataSource = new MatTableDataSource<any>(result.templates); 
				this.dataSource.data = result.templates;
				this.totalCount = result.total || result.templates.length;
				this.dataSource.paginator = this.paginator; 
			}else{
				this.notifier.error(result.msg);
			}
			this.loading = false; 
		})
	} 

	onPageChange(event: PageEvent): void { 
		this.limit = event.pageSize; 
		this.offset = event.pageIndex * this.limit; 

		this.fetchTemplates(); 
	} 

	onView(ele){
		const blob = new Blob([ele.html], { type: 'text/html' });
		const url = URL.createObjectURL(blob);
		window.open(url, '_blank');
	}

	onEdit(ele){
		this.router.navigate([`/website/register-template/${ele.id}`]);
	}

	onDelete(ele){
		const confirmed = confirm(`Are you sure you want to delete "${ele.name}"?`);
  		if (confirmed) {
			this.websiteService.deleteTemplate(ele.id).subscribe(result=>{
				if(result.success){
					this.notifier.success(result.msg);
					this.fetchTemplates();
				}else{
					this.notifier.error(result.msg);
				}
			})
		}
	}

	onAdd(){
		this.router.navigate([`/website/register-template`]);
	}

	onGenerate(ele: any) {
		this.authService.saveJsonInLocaLStorage("selectedTemplate", ele);
	  	this.router.navigate(['/website/generate-from-template'], {
		  	queryParams: {
		  		"businessId": this.businessId,
		  		"templateId": ele.id
		  	}
	  	});
	}

	canAddTemplate(){
		return this.authService.authorizeUser(["UPDATE_TEMPLATE"]);
	}
}