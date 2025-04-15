// src/app/components/generate-from-template/generate-from-template.component.ts
import { Component, OnInit, Input, Inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, FormControl, Validators } from '@angular/forms';
import { WebsiteGeneratorService } from '../website-generator.service';
import { NotifierService } from './../../../services/notifier.service';
import { SharedModule } from '../../../shared.module';
import { MaterialModules } from './../../../../material.module';
import { WebsiteTemplate } from './../website-template';
import { Router } from '@angular/router';
import { AuthenticationService } from './../../../services/auth-services/authentication.service';

@Component({
  selector: 'app-generate-from-template',
  standalone: true,
  imports: [MaterialModules, SharedModule, ReactiveFormsModule],
  templateUrl: './generate-from-template.component.html',
  styleUrls: ['./generate-from-template.component.scss']
})
export class GenerateFromTemplateComponent implements OnInit {
  templateId: string = '';
  template: any;
  form: FormGroup;
  htmlPreview: string = '';
  previewHtml: string = '';
  loading = false;
  variableKeys: string[] = [];
  variables: any[] = [];

  businesses: any[] = []; 
  selectedBusiness: any;
  businessId: string;
  pagePath: string;

  constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private websiteService: WebsiteGeneratorService,
    private notifier: NotifierService,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private authService: AuthenticationService,
  ) {
    this.form = this.fb.group({});
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      this.templateId = params['templateId']; // Get Template ID from route
      this.businessId = params['businessId']; // Get Template ID from route
      this.fetchFromLocal();
    });
  }

  fetchFromLocal(){
    this.selectedBusiness = this.authService.getTokenOrOtherStoredData("selected-site", "json");
    this.template = this.authService.getTokenOrOtherStoredData("selectedTemplate", "json");    
    if(!this.template){
      this.fetchTemplate(this.templateId);
    }
    if(!this.selectedBusiness){
      this.fetchBusiness(this.businessId);
    }

    if(this.template){
      this.initializeFormAndVariables();  
    }
  }

  fetchTemplate(templateId) {
    this.websiteService.getTemplate(templateId).subscribe(result => {
      if(result.success){
        this.template = WebsiteTemplate.fromJSON(result.template);
        this.authService.saveJsonInLocaLStorage("selectedTemplate", this.template);
        this.initializeFormAndVariables();
      }else{
        this.notifier.error(result.msg);
      }
    });  
  }

  fetchBusiness(businessId) {
    this.websiteService.getBusiness(businessId).subscribe(result => {
      if(result.success){
        this.selectedBusiness = result.data;
        this.authService.saveJsonInLocaLStorage("selected-site", this.selectedBusiness);
      }else{
        this.notifier.error(result.msg);
      }
    });  
  }

  initializeFormAndVariables(){
    this.variables = this.template.variables; 
    this.variableKeys = Object.keys(this.variables);
    this.buildForm(this.template.variables || {});
  }

  buildForm(variables: any) {
    const group: any = {};
    for (const key of Object.keys(variables)) {
      group[key] = [variables[key] || '', Validators.required];
    }
    this.form = this.fb.group(group);
    this.updatePreview();
    this.form.valueChanges.subscribe(() => this.updatePreview());
  }

  handleFileUpload(event: any, key: string) {
    const file = event.target.files[0];
    if (file) {
      this.variables[key].value = file;
    }
  }

  updatePreview() {
    if (!this.template || !this.template.html) return;
    let html = this.template.html;
    for (const key of Object.keys(this.form.value)) {
      const value = this.form.value[key];
      const regex = new RegExp(`{{\s*${key}\s*}}`, 'g');
      html = html.replace(regex, value);
    }
    this.htmlPreview = html;
  }

  generatePage() {
    if (this.form.invalid) {
      this.notifier.error("Invalid form");
      return;
    }
    if(!this.businessId){
      this.notifier.error("Please select or create a business");
      return  
    }

    const selectedBusiness = this.businesses.find(ele => ele.id === this.businessId);
    const keys = Object.keys(this.form.value);
    const filledVariables = {};
    for(const key in this.form.value){
      filledVariables[this.form.value[key].name] = this.form.value[key].value;
    }

    const payload = {
      businessId: this.businessId,
      templateId: this.template.id,
      filledVariables: filledVariables,
      template: this.template,
      business: this.selectedBusiness,
      path: this.pagePath
    };
    this.loading = true;
    this.websiteService.generateWebsite(payload).subscribe(result => {
      this.loading = false;
      if (result.success) {
        this.notifier.success(result.msg);
        this.authService.saveJsonInLocaLStorage(result.siteData.id, result.siteData);
        this.authService.storeValue("selectedPageId", result.siteData.id);
        this.router.navigate(['/website/preview'], {
          queryParams: {
            pageId: result.siteData.id,
            templateId: this.templateId,
            businessId: this.businessId
          }
        });
      } else {
        this.notifier.error(result.msg || "Error occured");
      }
    });
  }
}
