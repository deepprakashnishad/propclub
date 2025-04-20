import { Component, Input, Output, EventEmitter, ViewChild, ElementRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthenticationService } from './../../services/auth-services/authentication.service';
import {MaterialModules} from './../../../material.module';

@Component({
  selector: 'app-html-editor-preview',
  templateUrl: `./html-editor-preview.component.html`,
  standalone: true,
  imports: [FormsModule, CommonModule, MaterialModules],
})
export class HtmlEditorPreviewComponent {
  @Input() html: string = '';
  @Output() htmlUpdated: EventEmitter<string> = new EventEmitter<string>();

  authService: AuthenticationService = inject(AuthenticationService);

  @ViewChild('previewIframe') iframeRef!: ElementRef<HTMLIFrameElement>;

  editableHtml: string = '';

  ngOnInit() {
    this.editableHtml = this.html;
    if(this.html){

    }
  }

  ngAfterViewInit(){
    this.updatePreview();
  }
  emitUpdatedHtml() {

    this.updatePreview();
    this.htmlUpdated.emit(this.editableHtml);
  }

  updatePreview() {
    const iframe = this.iframeRef?.nativeElement;

    if (iframe) {
      const doc = iframe.contentDocument || iframe.contentWindow?.document;
      if (doc) {
        doc.open();
        doc.write(this.html || '');
        doc.close();
      }
    }
  }

  openPreviewInTab(){
    const newTab = window.open('', '_blank');
    if (newTab) {
      newTab.document.open();
      newTab.document.write(this.html);
      newTab.document.close();
    }
  }

  deploy(){
    const subdomain = prompt('Enter a subdomain:');
  }

  download(filename = 'page.html'){
    const blob = new Blob([this.html], { type: 'text/html' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    URL.revokeObjectURL(link.href);
  }
}
