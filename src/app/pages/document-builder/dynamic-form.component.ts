import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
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
  styleUrls: []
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


  constructor(
    private fb: FormBuilder, 
    private meta: Meta,
    private title: Title,
    private notifier: NotifierService,
    private _bottomSheet: MatBottomSheet,
    private documentService: DocumentService,
    private router: Router,
    private authService: AuthenticationService,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.getFieldsForDocumentType();
  }

  // Fetch the field configuration for the selected document type
  getFieldsForDocumentType() {
    this.documentService.getFieldsForDocumentType(this.selectedDocumentType).subscribe(fields=>{
      this.fields = fields;
      this.createForm(fields);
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
}
