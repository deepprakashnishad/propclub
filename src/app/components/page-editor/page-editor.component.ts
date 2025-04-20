import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule} from '@angular/forms';
import { AuthenticationService } from './../../services/auth-services/authentication.service';
import { NotifierService } from './../../services/notifier.service';
import { UploadDialogComponent } from './../upload-dialog/upload-dialog.component';

import {
  MatDialog,
  MatDialogRef
} from '@angular/material/dialog';

@Component({
  selector: 'app-page-editor',
  standalone: true,
  imports: [MatButtonModule, FormsModule],
  templateUrl: './page-editor.component.html',
  styleUrls: ['./page-editor.component.scss']
})
export class PageEditorComponent implements OnChanges {
  @Input() htmlContent: string = ''; // comes from your service
  @Input() siteId: string;
  @Output() htmlUpdated: EventEmitter<string> = new EventEmitter<string>();
  editableHtml: SafeHtml = '';
  sanitizer = inject(DomSanitizer);
  authService: AuthenticationService = inject(AuthenticationService);
  notifier: NotifierService = inject(NotifierService);
  dialog: MatDialog = inject(MatDialog);

  colors = {
    primary: '#3498db',
    secondary: '#2ecc71',
    accent: '#e74c3c'
  };

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['htmlContent']) {
      const doc = new DOMParser().parseFromString(this.htmlContent, 'text/html');

      // Inject <style> tags into <head>
      const styleTags = doc.querySelectorAll('style');
      styleTags.forEach(style => {
        const newStyle = document.createElement('style');
        newStyle.innerHTML = style.innerHTML;
        document.head.appendChild(newStyle);
      });

      // Inject <link rel="stylesheet"> into <head>
      const linkTags = doc.querySelectorAll('link[rel="stylesheet"]');
      linkTags.forEach(link => {
        const newLink = document.createElement('link');
        newLink.rel = 'stylesheet';
        newLink.href = link.getAttribute('href')!;
        document.head.appendChild(newLink);
      });
      this.editableHtml = this.sanitizer.bypassSecurityTrustHtml(doc.body.innerHTML);
    }
  }

  onSingleClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (target.tagName === 'IMG') {
      const imgElement = target as HTMLImageElement;
      const newUrl = prompt('Enter new image URL:');
      if (newUrl) {
        imgElement.src = newUrl;
      }
    }
  }

  onDoubleClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    this.openDialog(target as HTMLImageElement);
    if (target.tagName === 'IMG') {
      this.openDialog(target as HTMLImageElement)
    }
  }

  openDialog(target): void {
    if(!this.siteId){
      this.notifier.error("Site id is missing");
      return;
    }
    this.dialog.open(UploadDialogComponent, {
      width: '600px',
      data: { uploadPath: `website/${this.siteId}`, isMultiple: false}
    }).afterClosed().subscribe(result => {
      if (result && result.uploadedFiles && result.uploadedFiles.downloadUrl) {
        console.log('Uploaded files:', result.uploadedFiles.downloadUrl);
        console.log('Upload type:', result.type); // 'images'
        target.src = result.uploadedFiles.downloadUrl;
      }
    });
  }

  saveContent() {
    const edited = document.getElementById('editor-root')?.innerHTML || '';
      // Call your service here to save
      this.htmlUpdated.emit(edited);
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
}