// src/app/components/register-template/register-template.component.ts
import { Component, ViewChild, ElementRef, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { MaterialModules } from './../../../../material.module';
import { TagChipInputComponent } from './../../../components/tag-chip-input/tag-chip-input.component';
import { WebsiteGeneratorService } from './../website-generator.service';
import { NotifierService } from './../../../services/notifier.service';
import { SharedModule } from '../../../shared.module';
import { WebsiteTemplate } from './../website-template';
import { MatDialog } from '@angular/material/dialog'; 
import { VariableMetadataDialogComponent } from './../variable-metadata-dialog/variable-metadata-dialog.component';

@Component({
  selector: 'app-register-template',
  standalone: true,
  imports: [MaterialModules, SharedModule, TagChipInputComponent],
  templateUrl: './register-template.component.html',
  styleUrls: ['./register-template.component.scss']
})
export class RegisterTemplateComponent {
  loading = false;
  response: any = null;
  template: WebsiteTemplate = new WebsiteTemplate();
  htmlVariables: Array<any> = [];

  @ViewChild('previewIframe') iframeRef!: ElementRef<HTMLIFrameElement>;

  pages = [
    "index", "about-us", "contact-us", "catalog", "services", "landing_page", "single_page_application"
  ]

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

  themes = [
    {
      display: 'Modern Minimalist',
      value: 'modern_minimalist',
      description: 'Clean design with white space, ideal for professionals.'
    },
    {
      display: 'Elegant Dark',
      value: 'elegant_dark',
      description: 'Dark-themed sleek aesthetic for creatives.'
    },
    {
      display: 'Vibrant & Colorful',
      value: 'vibrant_colorful',
      description: 'Bold colors, fun fonts, suitable for artists or influencers.'
    },
    {
      display: 'Corporate Classic',
      value: 'corporate_classic',
      description: 'Traditional layout, perfect for business use.'
    },
    {
      display: 'Retro/Vintage',
      value: 'retro',
      description: 'Old-school, vintage-themed look.'
    },
    {
      display: 'Futuristic Neon',
      value: 'futuristic_neon',
      description: 'High-tech, glowing UI ideal for tech startups.'
    },
    {
      display: 'Nature Inspired',
      value: 'nature_inspired',
      description: 'Earthy tones, suitable for eco-friendly or wellness brands.'
    },
    {
      display: 'Magazine Style',
      value: 'magazine',
      description: 'Content-heavy layout, image-focused like a magazine.'
    },
    {
      display: 'Artistic & Bold',
      value: 'artistic_bold',
      description: 'Creative layouts for designers or artists.'
    },
    {
      display: 'Elegant Typography',
      value: 'elegant_typography',
      description: 'Focus on beautiful fonts and readability, perfect for bloggers.'
    }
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

  constructor(
    private http: HttpClient,
    private route: ActivatedRoute,
    private notifier: NotifierService,
    private websiteService: WebsiteGeneratorService,
    private dialog: MatDialog
  ) {
    this.route.paramMap.subscribe((params) => {
      const templateId = params.get('id'); // Get ID from route
      if(templateId){
        this.websiteService.getTemplate(templateId).subscribe(result => {
          if(result.success){
            this.template = WebsiteTemplate.fromJSON(result.template);  
          }else{
            this.notifier.error(result.msg);
          }
        });
      }
    });
  }

  onSelectionChange(event, type){
    console.log(event);
    this.template[type] = event;
  }

  validateTemplateData(template: {
    id?: string;
    name: string;
    category: string;
    theme: string;
    pagePath: string;
    html: string;
    variables: any;
    assets?: any;
    tags?: Array<string>;
  }): { valid: boolean; message?: string } {
    
    if (!template.name || template.name.trim().length === 0) {
      return { valid: false, message: 'Name is required.' };
    }

    if (!template.category || template.category.trim().length === 0) {
      return { valid: false, message: 'Category is required.' };
    }

    if (!template.theme || template.theme.trim().length === 0) {
      return { valid: false, message: 'Theme is required.' };
    }

    if (!template.pagePath || template.pagePath.trim().length === 0) {
      return { valid: false, message: 'Page path is required.' };
    }

    if (!template.html || template.html.trim().length === 0) {
      return { valid: false, message: 'HTML content is required.' };
    }

    if (!template.variables || template.variables.length==0) {
      return { valid: false, message: 'Variables cannot be empty.' };
    }

    return { valid: true };
  }


  openMetadataDialog() { 
    this.extractVariables();
    console.log(this.htmlVariables);
    const dialogRef = this.dialog.open(
      VariableMetadataDialogComponent, 
      { width: '800px', data: {vars: [...this.htmlVariables], old: this.template.variables} // make a shallow copy 
    });

    dialogRef.afterClosed().subscribe((result) => { 
      if (result) { 
        this.template.variables = result;
      } 
    }); 
  }

  onReset(){
    this.template = new WebsiteTemplate();
    this.updatePreview();
  }

  generateTemplateFromAI(){
    if(!this.template.layout || !this.template.theme || !this.template.category){
      this.notifier.error("Layout, theme and category are mandatory");
      return;
    }
    const result = this.websiteService.generateTemplateFromAI({
      audience: this.template.audience,
      tone: this.template.tone,
      layout: this.template.layout,
      theme: this.template.theme,
      pagePath: this.template.pagePath,
      category: this.template.category,
      name: this.template.name
    }).subscribe(result=>{
      console.log(result);
      if(result.success){
        this.notifier.success("Template creation successful");
        this.template = WebsiteTemplate.fromJSON(result['template']);
        this.updatePreview();
      }else{
        this.notifier.error("Failed to create template");
      }
    });
  }

  onSubmit() {
    // this.loading = true;
    // this.extractVariables();
    const result = this.validateTemplateData(this.template);
    if (!result.valid) {
      this.notifier.error(result.message);
      return;
    }

    this.websiteService.registerTemplate(this.template).subscribe(result=>{
      if(result.success){
        this.template.id = result.template.id;
        this.notifier.success(result.msg);
      }else{
        this.notifier.error(result.msg);
      }
    });
  }

  assetsUploaded(event, type){
    /*this.selectedProperty.assets.imgs.push(event);
    this.propertyService.update(this.selectedProperty).subscribe(response=>{
      console.log(response);
      if(response.success){
        this.notifier.success("Property updated successfully");  
      }else{
        this.notifier.error("Propery could not be updated");
      }
    });*/
  }  

  updatePreview() {
    const iframe = this.iframeRef?.nativeElement;

    if (iframe) {
      const doc = iframe.contentDocument || iframe.contentWindow?.document;
      if (doc) {
        doc.open();
        doc.write(this.template.html || '');
        doc.close();
      }
    }
  }

  extractVariables() {
    if (!this.template.html) {
      return;
    }

    const loopRegex = /{{#each (\w+)}}([\s\S]*?){{\/each}}/g;
    const singleVarRegex = /{{\s*([\w.]+)\s*}}/g;

    const loopVariables: any[] = [];
    const loopFieldSet = new Set<string>();

    let modifiedHtml = this.template.html;

    // Step 1: Extract loop blocks and their internal fields
    let match;
    while ((match = loopRegex.exec(this.template.html)) !== null) {
      const loopName = match[1];
      const loopContent = match[2];

      const fields = Array.from(loopContent.matchAll(singleVarRegex))
        .map(m => m[1]);

      const uniqueFields = [...new Set(fields)];

      const fieldObjects = uniqueFields.map(field => {
        loopFieldSet.add(`${loopName}.${field}`); // Mark to exclude from top-level
        return {
          name: field,
          type: this.inferType(field),
          desc: ''
        };
      });

      loopVariables.push({
        name: loopName,
        type: 'array',
        desc: '',
        fields: fieldObjects
      });

      modifiedHtml = modifiedHtml.replace(loopContent, '');
    }

    // Step 2: Extract all variables from full HTML
    const allVars = Array.from(modifiedHtml.matchAll(singleVarRegex)).map(m => m[1]);

    // Step 3: Remove loop variables (like features.title) from top-level
    const topLevelVars = allVars
      .filter(name => !loopFieldSet.has(name) && !name.includes('.')) // Keep only true top-level
      .filter((v, i, arr) => arr.indexOf(v) === i); // Unique only

    const flatVariables = topLevelVars.map(name => ({
      name,
      type: this.inferType(name),
      desc: '',
    }));

    // Step 4: Combine top-level + loop-based variables
    this.htmlVariables = [...flatVariables, ...loopVariables];
  }

  // 👇 Type inference based on variable name
  inferType(name: string): string {
    const lower = name.toLowerCase();
    if (lower.includes('image') || lower.includes('logo')) return 'image';
    if (lower.includes('file') || lower.includes('document')) return 'file';
    if (lower.includes('desc') || lower.includes('text') || lower.includes('content')) return 'textarea';
    return 'string';
  }

  searchTagsUpdated(event, type){
    if(!this.template.tags){
      this.template.tags = [];
    }
    this.template.tags = event.map(ele => ele.tagname);    
  }
}
