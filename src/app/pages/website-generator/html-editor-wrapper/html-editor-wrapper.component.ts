import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HtmlEditorPreviewComponent } from './../../../components/html-editor-preview/html-editor-preview.component'; // adjust path as needed
import { PageEditorComponent } from './../../../components/page-editor/page-editor.component'; // adjust path as needed
import { AuthenticationService } from './../../../services/auth-services/authentication.service';
import { NotifierService } from './../../../services/notifier.service';
import { WebsiteGeneratorService } from '../website-generator.service';
import { ActivatedRoute } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule} from '@angular/forms';

@Component({
  selector: 'app-html-editor-wrapper',
  standalone: true,
  imports: [PageEditorComponent, HtmlEditorPreviewComponent, MatButtonModule, FormsModule, CommonModule],
  templateUrl: `./html-editor-wrapper.component.html`
})
export class HtmlEditorWrapperComponent implements OnInit {
  html: string = `<div class="text-red-500 text-xl font-bold">Edit this HTML</div>`;
  selectedPageId;
  selectedSiteId;
  selectedTemplateId;
  selectedPath;
  selectedPage; 
  selectedSite; 
  sanitizedHtml: string;
  editableHtml: string;
  sanitizer = inject(DomSanitizer);

  colors = {
    primary: '#3498db',
    secondary: '#2ecc71',
    accent: '#e74c3c'
  };

  isHtmlEditor: boolean = false;


  constructor(
    private authService: AuthenticationService,
    private notifier: NotifierService,
    private websiteService: WebsiteGeneratorService,
    private route: ActivatedRoute
  ){}

  ngOnInit(){
    /*this.selectedPageId = this.authService.getTokenOrOtherStoredData("selectedPageId");
    this.selectedPage = this.authService.getTokenOrOtherStoredData(this.selectedPageId, "json");
    this.selectedSite = this.authService.getTokenOrOtherStoredData("selected-site", "json");

    if(this.selectedPage){
      this.html = this.selectedPage.html;
    }*/

    // if(!this.selectedPage){
      this.route.queryParams.subscribe(params=>{
        this.selectedSiteId = params['businessId'];
        this.selectedPath = params['path'];
        this.selectedTemplateId = params['templateId'];
        this.websiteService.getGeneratedContent(params['businessId'], params['templateId']).subscribe(result=>{
          if(result.success){
            const page =result['page']; 
            this.authService.saveJsonInLocaLStorage(page.id, page);
            this.authService.storeValue("selectedPageId", page.id);
            this.selectedPath = page['path'];
             //this.sanitizer.bypassSecurityTrustHtml();
            this.sanitizedHtml = this.sanitizePreviewHTML(page['html']);
            this.editableHtml = this.sanitizedHtml;
          }else{
            this.notifier.error("Failed to find the page");
          }
        })
        console.log(this.selectedSiteId);
      });
    // }
  }

  onHtmlUpdated(updatedHtml: any) {
    if(this.isHtmlEditor){
      this.sanitizedHtml = updatedHtml;  
    }else{
      this.editableHtml = updatedHtml;
    }   
    
    console.log('Updated HTML from wrapper:', updatedHtml);
    this.websiteService.updateWebsitePage({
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
    })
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

  updateThemeColors() {
    const editor = document.getElementById('editor-root');
    if (!editor) return;

    const styleTag = editor.querySelector('#dynamic-theme') as HTMLStyleElement;
    if (!styleTag) return;

    const css = `
      :root {
        --primary: ${this.colors.primary};
        --secondary: ${this.colors.secondary};
        --accent: ${this.colors.accent};
      }
      .bg-primary {
        background-color: var(--primary);
      }
      .text-primary {
        color: var(--primary);
      }
      .bg-secondary {
        background-color: var(--secondary);
      }
      .text-secondary {
        color: var(--secondary);
      }
      `;

    styleTag.innerHTML = css;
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
}
