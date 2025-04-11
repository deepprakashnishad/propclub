// src/app/components/generate-from-template/generate-from-template.component.ts
import { Component, OnInit, Input } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, FormControl, Validators } from '@angular/forms';
import { WebsiteGeneratorService } from '../website-generator.service';
import { NotifierService } from './../../../services/notifier.service';
import { SharedModule } from '../../../shared.module';
import { MaterialModules } from './../../../../material.module';
import { WebsiteTemplate } from './../website-template';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog'; 
import { CreateBusinessDialogComponent } from './../create-business-dialog/create-business-dialog.component';

@Component({
  selector: 'app-generate-from-template',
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
  // selectedBusiness: any;
  businessId: string;

  constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private websiteService: WebsiteGeneratorService,
    private notifier: NotifierService,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private dialog: MatDialog
  ) {
    this.form = this.fb.group({});
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      this.templateId = params['templateId']; // Get Template ID from route
      this.businessId = params['businessId']; // Get Template ID from route
      if(this.templateId){
         this.fetchTemplate(this.templateId); 
      }
    });
  }

  /*openCreateBusinessDialog() { 
    const dialogRef = this.dialog.open(CreateBusinessDialogComponent, { width: '400px' });
    dialogRef.afterClosed().subscribe((result) => {
      if (result?.success) {
        this.fetchBusinesses();
        this.businessId = result.data.id;
        // this.selectedBusiness = result.data;
      }
    });
  }  */

  fetchTemplate(templateId) {
    this.websiteService.getTemplate(templateId).subscribe(result => {
      if(result.success){
        this.template = WebsiteTemplate.fromJSON(result.template);
        this.variables = this.template.variables; 
        this.variableKeys = Object.keys(this.variables);
        this.buildForm(this.template.variables || {});

      }else{
        this.notifier.error(result.msg);
      }
    });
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
    console.log(this.form.value);
    const keys = Object.keys(this.form.value);
    const filledVariables = {};
    for(const key in this.form.value){
      filledVariables[this.form.value[key].name] = this.form.value[key].value;
    }

    const payload = {
      businessId: this.businessId,
      templateId: this.template.id,
      templateHtml: this.template.html,
      filledVariables: filledVariables
    };
    this.loading = true;
    this.websiteService.generateWebsite(payload).subscribe(result => {
      this.loading = false;
      if (result.success) {
        this.notifier.success(result.msg);
        this.router.navigate(['/website']);
      } else {
        this.notifier.error(result.msg);
      }
    });
  }
}
