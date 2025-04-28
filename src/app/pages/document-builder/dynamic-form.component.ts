import { Component, Inject, OnInit } from '@angular/core';
import { animate, state, style, transition, trigger } from '@angular/animations';

import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { DOCUMENT } from '@angular/common';
import { Meta, Title } from '@angular/platform-browser';
import { HttpClient } from '@angular/common/http';
import { MaterialModules } from './../../../material.module';
import { SharedModule } from '../../shared.module';
import { NotifierService } from './../../services/notifier.service';
import { AuthenticationService } from './../../services/auth-services/authentication.service';

import { environment } from './../../../environments/environment';
import { copyToClipboard } from './../../utils/utilities';
import {ShareComponent} from './../../components/share/share.component';
import { DocumentService } from './document.service';
import { MatBottomSheet } from '@angular/material/bottom-sheet';

const docDB = [
    {
      document: 'Resume', 
      fields:["Name", "Email", "Phone", "LinkedIn", "Portfolio", "Summary", "Skills", "Experience", "Certifications"]
    },
    {
      document: 'FIR', 
      fields:["Name", "Email", "Phone", "Incident Detail", "Datetime"]
    },
    {
      document: 'Bank Application', 
      fields:["Name", "Email", "Phone", "Subject", "Application Body", "Footer"]
    }
  ];

@Component({
  selector: 'app-dynamic-form',
  standalone: true,
  imports: [MaterialModules, SharedModule],
  templateUrl: './dynamic-form.component.html',
  styleUrls: ['./dynamic-form.component.scss'],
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
export class DynamicFormComponent implements OnInit {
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

  documentTypes = [
    'Resume',
    'FIR',
    'Bank Application'
  ];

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
          this.getFieldsForDocumentType(toolId);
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
    this.documentService.getToolDetails(toolId).subscribe(tool=>{
      this.selectedTool = tool;
    })
  }

  // Fetch the field configuration for the selected document type
  getFieldsForDocumentType(toolId) {
    this.documentService.getFieldsForDocumentType(toolId).subscribe(fields=>{
      if(fields.length>0){
        this.fields = fields;
        this.createForm(fields);  
      }else{
        this.notifier.error("Something went wrong with the tool. Try out some other tools.");
        this.router.navigate(['/document-info-collector']);
      }
      
    });
  }

  // Dynamically create form based on the fetched field data
  createForm(fields: any[]) {
    const formGroup = {};
    fields.forEach(field => {
      if (field.isMandatory) {
        formGroup[field.fieldName] = [null, Validators.required]; // add validation for mandatory fields
      } else {
        formGroup[field.fieldName] = [null]; // no validation for optional fields
      }
    });
    this.form = this.fb.group(formGroup);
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

  generateContent(){
    if (this.form.valid) {
      var formData = this.form.value;
      /*const fieldsData = this.fields.map(field=>{
        return {name: field.fieldName, description: field.fieldDescription}
      })*/
      const matchedDoc = docDB.find(doc => doc.document === this.selectedDocumentType);

      this.documentService.generateContent({
        language: this.selectedLanguage,
        documentType: this.selectedDocumentType,
        data: formData,
        fields: matchedDoc['fields']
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
  }

  navigateTo(toolId){
    this.router.navigate(['/document-info-collector', toolId]);
  }
}
