// src/app/components/generate-from-template/generate-from-template.component.ts
import { Component, OnInit, Input } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, FormControl, Validators } from '@angular/forms';
import { WebsiteGeneratorService } from '../website-generator.service';
import { NotifierService } from './../../../services/notifier.service';
import { AuthenticationService } from './../../../services/auth-services/authentication.service';
import { SharedModule } from '../../../shared.module';
import { MaterialModules } from './../../../../material.module';
import { WebsiteTemplate } from './../website-template';
import { Router } from '@angular/router';

@Component({
  selector: 'app-website-generator-landing',
  standalone: true,
  imports: [MaterialModules, SharedModule, ReactiveFormsModule],
  templateUrl: './website-generator-landing.component.html',
  styleUrls: ['./website-generator-landing.component.scss']
})
export class WebsiteGeneratorLandingComponent implements OnInit {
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
  selectedBusinessId: string;

  constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private websiteService: WebsiteGeneratorService,
    private notifier: NotifierService,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private authService: AuthenticationService
  ) {
    this.form = this.fb.group({});
  }

  ngOnInit(): void {
    this.fetchBusinesses();
  }

  fetchBusinesses() { 
    this.websiteService.getBusinesses().subscribe(res => { 
      if (res.success && res.data.length>0) {
      	this.businesses = res.data;
      }else{
      	this.router.navigate(["/website/landing"], {
          queryParams: {
            redirectTo: '/website/list-template'
          }
        });
      }
    }); 
  }  

  openCreateBusinessDialog() { 
    this.router.navigate(["/website/landing"], {
      queryParams: {
        redirectTo: '/website/list-template'
      }
    });
  }  

  gotoTemplateSelection(){
    const selectedBusiness = this.businesses.find(ele=>ele.id===this.selectedBusinessId);
    console.log(selectedBusiness);
    this.authService.saveJsonInLocaLStorage("selected-site", selectedBusiness);
    this.router.navigate([`/website/list-template`], {queryParams: {businessId: this.selectedBusinessId}});
  }
}