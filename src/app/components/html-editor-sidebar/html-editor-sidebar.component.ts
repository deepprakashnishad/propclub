import { 
  Component, 
  EventEmitter, 
  Input, 
  Output, 
  OnDestroy,
  AfterViewInit,
  ViewChild,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  ChangeDetectorRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { CKEditorModule } from '@ckeditor/ckeditor5-angular';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Subject } from 'rxjs';
import * as pdfjsLib from 'pdfjs-dist';
import { CKEditorComponent } from '@ckeditor/ckeditor5-angular';
import CustomEditor from '../../ckeditor/custom-plugins/custom-editor';

const PDFJS_VERSION = '5.2.133';
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${PDFJS_VERSION}/build/pdf.worker.min.mjs`;

@Component({
  standalone: true,
  selector: 'app-html-editor-sidebar',
  templateUrl: './html-editor-sidebar.component.html',
  styleUrls: ['./html-editor-sidebar.component.scss'],
  encapsulation: ViewEncapsulation.None,
  imports: [
    CommonModule,
    CKEditorModule,
    MatButtonModule,
    MatProgressSpinnerModule
  ]
})
export class HtmlEditorSidebarComponent implements OnDestroy, AfterViewInit {
  private _content: string = "";
  private contentUpdateLock: boolean = false;
  
  @Input() get content(): string {
    return this._content;
  }
  set content(value: string) {
    this._content = value;
    this.setEditorContent();
  }
  
  @Input() isVisible = false;
  @Output() isVisibleChange = new EventEmitter<boolean>();
  @Output() saved = new EventEmitter<string>();
  @Output() closed = new EventEmitter<void>();

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  @ViewChild(CKEditorComponent) editorComponent!: CKEditorComponent;

  public Editor = CustomEditor;
  public editorInstance: any;
  public editorConfig = CustomEditor.defaultConfig;
  public isLoading = true;
  public loadError: string | null = null;

  private destroy$ = new Subject<void>();

  constructor(private cdr: ChangeDetectorRef) {
    afterNextRender(() => {
      this.initializeEditor();
    });
  }

  async initializeEditor() {
    try {
      // Editor is already set to CustomEditor, just need to verify it loads
      this.loadError = null;
    } catch (error) {
      console.error('Editor initialization error:', error);
      this.loadError = 'Failed to initialize editor';
    } finally {
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
    this.destroyEditor();
  }

  ngAfterViewInit() {
    // Initialization handled by CKEditor component
  }

  private setEditorContent() {
    if (!this.editorInstance || this.contentUpdateLock) return;
    
    try {
      this.contentUpdateLock = true;
      setTimeout(() => {
        if (this._content !== this.editorInstance.getData()) {
          this.editorInstance.setData(this._content);
        }
        this.contentUpdateLock = false;
      }, 0);
    } catch (error) {
      console.error('Error updating editor content:', error);
      this.contentUpdateLock = false;
    }
  }

  public onReady(editor: any) {
    this.editorInstance = editor;
    this.setEditorContent();
  }

  public save() {
    if (this.editorInstance) {
      const content = this.editorInstance.getData();
      this.saved.emit(content);
      this.close();
    }
  }

  public close() {
    this.destroyEditor();
    this.closed.emit();
    this.isVisibleChange.emit(false);
  }

  private destroyEditor() {
    if (this.editorInstance) {
      this.editorInstance.destroy().then(() => {
        this.editorInstance = null;
      });
    }
  }

  public preventBubbling(event: Event) {
    event.stopPropagation();
  }

  importPDF(): void {
    this.fileInput.nativeElement.click();
  }

  async handlePDFUpload(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    
    if (!file) return;

    try {
      this.isLoading = true;
      this.loadError = null;
      
      const pdfText = await this.extractTextFromPDF(file);
      this._content = pdfText;
      this.setEditorContent();
      
    } catch (error) {
      console.error('PDF processing error:', error);
      this.loadError = 'Failed to process PDF file';
    } finally {
      this.isLoading = false;
      input.value = '';
      this.cdr.detectChanges();
    }
  }

  private async extractTextFromPDF(file: File): Promise<string> {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
    let htmlContent = '<div class="pdf-content">';

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      
      htmlContent += textContent.items
        .map(item => (item as any).str)
        .filter(text => text.trim())
        .map(text => {
          const escapedText = text
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
          return `<p>${escapedText}</p>`;
        })
        .join('');
    }

    return htmlContent + '</div>';
  }
}