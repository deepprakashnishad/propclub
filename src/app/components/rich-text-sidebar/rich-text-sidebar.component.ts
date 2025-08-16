import { Component, EventEmitter, Input, Output, ViewChild, AfterViewInit } from '@angular/core';
import { QuillEditorComponent } from 'ngx-quill';
import Quill from 'quill';
import 'quill/dist/quill.snow.css';
import { FormsModule } from '@angular/forms'; // Add this import

// Type declarations for modules
interface QuillToolbar {
  addHandler: (format: string, handler: () => void) => void;
}

interface QuillModules {
  toolbar: any[];
  imageResize?: {
    displaySize: boolean;
    modules: string[];
  };
  betterTable?: any;
}

@Component({
  selector: 'app-rich-text-sidebar',
  templateUrl: './rich-text-sidebar.component.html',
  styleUrls: ['./rich-text-sidebar.component.scss'],
  standalone: true,
  imports: [QuillEditorComponent, FormsModule] // Add FormsModule here
})
export class RichTextSidebarComponent implements AfterViewInit {
  @Input() content = '';
  @Input() visible = false;
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() saved = new EventEmitter<string>();
  @Output() closed = new EventEmitter<void>();

  @ViewChild(QuillEditorComponent) editor!: QuillEditorComponent;

  modules: QuillModules = {
    toolbar: [
      ['bold', 'italic', 'underline', 'strike'],
      ['blockquote', 'code-block'],
      [{ 'header': 1 }, { 'header': 2 }],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'script': 'sub'}, { 'script': 'super' }],
      [{ 'indent': '-1'}, { 'indent': '+1' }],
      [{ 'direction': 'rtl' }],
      [{ 'size': ['small', false, 'large', 'huge'] }],
      [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
      [{ 'color': [] }, { 'background': [] }],
      [{ 'font': [] }],
      [{ 'align': [] }],
      ['link', 'image', 'video'],
      ['clean']
    ]
  };

  async ngAfterViewInit() {
    await this.loadOptionalModules();
    this.setupImageHandler();
  }

  private async loadOptionalModules() {
    const ImageResize = (await import('quill-image-resize-module')).default;
    Quill.register('modules/imageResize', ImageResize);
    this.modules = {
      ...this.modules,
      imageResize: {
        displaySize: true,
        modules: ['Resize', 'DisplaySize']
      }
    };

    try {
      const { default: QuillBetterTable } = await import('quill-better-table');
      Quill.register('modules/betterTable', QuillBetterTable);
      this.modules = {
        ...this.modules,
        betterTable: {
          operationMenu: {
            items: {
              insertColumnRight: { text: 'Insert column right' },
              insertRowBelow: { text: 'Insert row below' }
            }
          }
        }
      };
    } catch (error) {
      console.warn('BetterTable module not available:', error);
    }
  }

  private setupImageHandler() {
    const toolbar = this.editor?.quillEditor?.getModule('toolbar') as QuillToolbar;
    if (toolbar?.addHandler) {
      toolbar.addHandler('image', this.imageHandler.bind(this));
    }
  }

  private imageHandler() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    
    input.onchange = async () => {
      const file = input.files?.[0];
      if (file) {
        const imageUrl = await this.uploadImage(file);
        const range = this.editor.quillEditor.getSelection();
        this.editor.quillEditor.insertEmbed(range?.index || 0, 'image', imageUrl);
      }
    };
    
    input.click();
  }

  private uploadImage(file: File): Promise<string> {
    return new Promise((resolve) => {
      const mockUrl = URL.createObjectURL(file);
      resolve(mockUrl);
    });
  }

  save() {
    this.saved.emit(this.content);
    this.close();
  }

  close() {
    this.visibleChange.emit(false);
    this.closed.emit();
  }
}