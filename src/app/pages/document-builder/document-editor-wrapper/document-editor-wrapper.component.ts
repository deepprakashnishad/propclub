import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HtmlEditorPreviewComponent } from './../../../components/html-editor-preview/html-editor-preview.component'; // adjust path as needed
import { PageEditorComponent } from './../../../components/page-editor/page-editor.component'; // adjust path as needed
import { AuthenticationService } from './../../../services/auth-services/authentication.service';
import { NotifierService } from './../../../services/notifier.service';
import { ActivatedRoute } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule} from '@angular/forms';
import { downloadPdf, downloadWord } from './../../../utils/utilities';

@Component({
  selector: 'app-document-editor-wrapper',
  standalone: true,
  imports: [PageEditorComponent, HtmlEditorPreviewComponent, MatButtonModule, FormsModule, CommonModule],
  templateUrl: `./document-editor-wrapper.component.html`
})
export class DocumentEditorWrapperComponent implements OnInit {
  html: string = `<div class="text-red-500 text-xl font-bold">Edit this HTML</div>`;
  
  sanitizedHtml: string;
  editableHtml: string;
  sanitizer = inject(DomSanitizer);

  colors = {
    primary: '#3498db',
    secondary: '#2ecc71',
    accent: '#e74c3c'
  };

  isHtmlEditor: boolean = false;
  docType: string;


  constructor(
    private authService: AuthenticationService,
    private notifier: NotifierService,
    private route: ActivatedRoute
  ){}

  ngOnInit(){
    this.route.queryParams.subscribe(params=>{
      this.docType = params['docType'];
      this.html = this.authService.getTokenOrOtherStoredData(this.docType);
      this.sanitizedHtml = this.sanitizePreviewHTML(this.html);
      this.editableHtml = this.sanitizedHtml;
    });
  }

  onHtmlUpdated(updatedHtml: any) {
    if(this.isHtmlEditor){
      this.sanitizedHtml = updatedHtml;  
    }else{
      this.editableHtml = updatedHtml;
    }   
    
    console.log('Updated HTML from wrapper:', updatedHtml);
    /*this.websiteService.updateWebsitePage({
      html: updatedHtml,
      siteId: this.selectedSiteId,
      selectedTemplateId: this.selectedTemplateId,
      pagePath: this.selectedPath
    }).subscribe(result=>{
      console.log(result);
      if(result['success']){
        this.notifier.success("HTML updated successfully");
      }else{
        this.notifier.error("Failed to update HTML");
      }
    })*/
  }

  openPreviewInTab(){
    const newTab = window.open('', '_blank');
    const edited = document.getElementById('editor-root')?.innerHTML || '';
    if (newTab) {
      newTab.document.open();
      newTab.document.write(this.sanitizePreviewHTML(edited));
      newTab.document.close();
    }
  }  

  download(filename = 'page.html'){
    const edited = document.getElementById('editor-root')?.innerHTML || '';
    const blob = new Blob([this.sanitizePreviewHTML(edited)], { type: 'text/html' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  toggleEditor(){
    if(this.isHtmlEditor){
      this.wrapHtmlWithEditableContainer(this.sanitizedHtml);
      this.isHtmlEditor = false;
    }else{
      const edited = document.getElementById('editor-root')?.innerHTML || '';
      this.sanitizedHtml = this.sanitizePreviewHTML(edited);
      this.isHtmlEditor = true;
    }
  }

  sanitizePreviewHTML(htmlString: string): string {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlString, 'text/html');

    // Remove contenteditable attribute
    doc.querySelectorAll('[contenteditable]').forEach(el => {
      el.removeAttribute('contenteditable');
    });

    // Remove .editable-full class
    doc.querySelectorAll('.editable-full').forEach(el => {
      el.classList.remove('editable-full');
    });

    // Remove data-var attributes
    doc.querySelectorAll('[data-var]').forEach(el => {
      el.removeAttribute('data-var');
    });

    return doc.body.innerHTML;
  } 

  wrapHtmlWithEditableContainer(page: string): void {
    const wrapperStart = `<div contenteditable="true" class="editable-full">`;
    const wrapperEnd = `</div>`;

    // Only wrap if not already wrapped
    if (!page.includes('contenteditable="true"')) {
      page = `${wrapperStart}${page}${wrapperEnd}`;
    }
  }

  exportToDocx(){
    downloadWord(this.sanitizedHtml, `${this.docType??"document"}.docx`);
  }

  printToPdf(){
    downloadPdf(this.sanitizedHtml, `${this.docType??"document"}.pdf`)
  }
}
