import { Component, Inject, OnInit } from '@angular/core';
import { animate, state, style, transition, trigger } from '@angular/animations';
import { DynamicFormComponent } from './../../../components/dynamic-form/dynamic-form.component';

import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { DOCUMENT } from '@angular/common';
import { Meta, Title } from '@angular/platform-browser';
import { HttpClient } from '@angular/common/http';
import { MaterialModules } from './../../../../material.module';
import { SharedModule } from '../../../shared.module';
import { NotifierService } from './../../../services/notifier.service';
import { AuthenticationService } from './../../../services/auth-services/authentication.service';

import { environment } from './../../../../environments/environment';
import { copyToClipboard } from './../../../utils/utilities';
import {ShareComponent} from './../../../components/share/share.component';
import { DocumentService } from './../document.service';
import { MatBottomSheet } from '@angular/material/bottom-sheet';

@Component({
  selector: 'app-tool',
  standalone: true,
  imports: [MaterialModules, SharedModule, DynamicFormComponent],
  templateUrl: './tool.component.html',
  styleUrls: ['./tool.component.scss'],
  animations: [
    trigger('cardHover', [
      state('normal', style({
        transform: 'scale(1)'
      })),
      state('hovered', style({
        transform: 'scale(1.03)'
      })),
      transition('normal <=> hovered', animate('200ms ease-in-out'))
    ])
  ]
})
export class ToolComponent implements OnInit {
  selectedDocumentType: string = 'Resume'; // example document type
  form: FormGroup;
  fields: any[] = [];

  languages = [
    'English',
    'Hindi',
    'Bengali',
    'French',
    'German',
    'Kannada',
    'Marathi',
    'Tamil',
  ];
  selectedLanguage: string = "English";

  selectedTool: any;
  searchTerm = '';
  tools: any[] = []; // Populate this with your actual tools data
  filteredTools: any[] = [];
  selectedToolId: string;
  constructor(
    private fb: FormBuilder, 
    private meta: Meta,
    private title: Title,
    private notifier: NotifierService,
    private _bottomSheet: MatBottomSheet,
    private documentService: DocumentService,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private authService: AuthenticationService,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    try{
      this.activatedRoute.paramMap.subscribe(params => {
        const toolId = params.get('toolId');
        this.selectedToolId = toolId;
        if(toolId){
          this.getToolDetails(toolId);
        }else{
          // Redirect to tools index page
          this.getToolList();
        }
      });
    }catch(e){
      console.log(e);
    }
  }

  getToolList(){
    this.documentService.getToolList().subscribe(result=>{

      if(result.success){
        this.tools = result['tools'];
        this.filteredTools = [...this.tools];
      }else{
        this.notifier.error("Failed to fetch tool list");
      }
      
    })
  }

  filterTools() {
    if (!this.searchTerm) {
      this.filteredTools = [...this.tools];
    } else {
      this.filteredTools = this.tools.filter(tool =>
        tool.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        tool.description.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        tool.category.toLowerCase().includes(this.searchTerm.toLowerCase())
      );
    }
  }

  hoverCard(tool: any) {
    tool.hover = true;
  }

  unhoverCard(tool: any) {
    tool.hover = false;
  }

  getToolDetails(toolId){
    this.documentService.getToolDetails(toolId).subscribe(result=>{
      this.selectedTool = result['tool'];
    })
  }

  // Submit the form data
  onSubmit() {
    if (this.form.valid) {
      const formData = this.form.value;
      // Handle the form submission (e.g., send data to the backend for document generation)
      console.log('Form submitted:', formData);
    }
  }

  applySelection(event: string, type: string){
    if(type==="documentType"){
      this.selectedDocumentType = event;
    }else if(type==="language"){
      this.selectedLanguage = event;
    }
  }

  handleFormAction(event: { type: string, values: any }) {
    if (event.type === 'generate') {
      this.generateContent(event.values);
    } 
  }

  generateContent(formData){
    this.documentService.generateContentByTool({
      toolId: this.selectedTool.id,
      data: formData,
    }).subscribe(result=>{

      if(result.success){
        this.notifier.success("Document html is generated");

        this.authService.storeValue(this.selectedDocumentType, result.content);
        this.router.navigate(['/document/editor'], {
          queryParams: {
            docType: this.selectedDocumentType
          }
        });
      }else{
        this.notifier.error("Failed to generate html");
      }
      
    });
  }

  navigateTo(toolId=undefined){
    if(toolId){
      this.router.navigate(['/document-info-collector', toolId]);  
    }else{
      this.router.navigate(['/document-info-collector']);  
    }
    
  }
}
