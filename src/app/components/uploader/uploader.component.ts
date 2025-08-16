import { Component, EventEmitter, Input, Output, ViewChild, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotifierService } from '../../services/notifier.service';
import { MaterialModules } from './../../../material.module';
import { FirestorageUploaderComponent } from './../firestorage-uploader/firestorage-uploader.component';

@Component({
  selector: 'app-uploader',
  standalone: true,
  imports: [CommonModule, MaterialModules, FirestorageUploaderComponent],
  templateUrl: './uploader.component.html',
  styleUrls: ['./uploader.component.scss']
})
export class UploaderComponent {
  isHovering: boolean;
  @Input() header: string = "Drag and Drop a File";
  @Input() displayUploadedFiles: boolean = false;
  @Input() maxAllowedFileSize: number; // In KB
  @Input() isMultiple = true;
  @Input() uploadServer: string = "firestorage";
  @Input() accept = "image/*";
  @ViewChild('fileInput') fileInput;
  files: File[] = [];
  uploadedFiles: any[] = []; // Track all uploaded files

  @Input() newFilename: string = undefined;
  @Input() uploadPath;
  @Output() imageUploaded: EventEmitter<any[]> = new EventEmitter<any[]>();

  constructor(private notifier: NotifierService) {}

  toggleHover(event: any) {
    this.isHovering = event;
  }

  onDrop(files: any) {
    if (this.isMultiple) {
      for (let i = 0; i < files.length; i++) {
        this.addFile(files.item(i));
      }
    } else {
      this.files = []; // Clear previous files for single upload
      const file = files.item(0);
      this.addFile(this.newFilename ? this.renameFile(file, this.newFilename) : file);
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['uploadServer']) {
      console.log('uploadServer changed:', changes['uploadServer'].currentValue);
    }
  }

  renameFile(originalFile: File, newName: string): File {
    return new File([originalFile], newName, {
      type: originalFile.type,
      lastModified: originalFile.lastModified,
    });
  }

  imageUploadComplete(event: any | any[], uploadPath: string) {
    // Handle both single and multiple upload completions
    if (Array.isArray(event)) {
      const uploadResults = event.map((e, index) => this.createUploadResult(e, this.files[index], uploadPath));
      this.uploadedFiles = [...this.uploadedFiles, ...uploadResults];
      this.imageUploaded.emit(uploadResults);
    } else {
      let lastIndex = this.files.length - 1;
      const uploadResult = this.createUploadResult(event, this.files[lastIndex], uploadPath);
      this.uploadedFiles.push(uploadResult);
      this.imageUploaded.emit([uploadResult]);
    }
    
    // Clear files after upload if not displaying them
    if (!this.displayUploadedFiles) {
      this.files = [];
    }
  }

  private createUploadResult(event: any, file: File, uploadPath: string): any {
    const fileType = this.getFileType(file);
    return typeof event === "object" ? {
      filename: event.filename,
      downloadUrl: event.downloadUrl,
      uploadPath: uploadPath,
      type: fileType
    } : {
      downloadUrl: event,
      uploadPath: uploadPath,
      type: fileType
    };
  }

  getFileType(file: File): string {
    const type = file.type;

    if (type.startsWith('image/')) return 'imgs';
    if (type.startsWith('video/')) return 'vids';
    if (type === 'application/pdf') return 'pdfs';

    const extension = file.name.split('.').pop()?.toLowerCase();
    if (['txt', 'md', 'doc', 'docx'].includes(extension)) return 'notes';

    return 'others';
  }

  onClickFileInputButton(): void {
    this.fileInput.nativeElement.click();
  }

  onChangeFileInput(): void {
    const files: FileList = this.fileInput.nativeElement.files;
    if (!this.isMultiple) {
      this.files = []; // Clear previous files for single upload
    }

    for (let i = 0; i < files.length; i++) {
      this.addFile(files[i]);
    }
  }

  private addFile(file: File): void {
    if (this.maxAllowedFileSize && file.size > this.maxAllowedFileSize * 1024) {
      this.notifier.notify("error", `File '${file.name}' exceeds maximum allowed size of ${this.maxAllowedFileSize} KB`);
      return;
    }

    const processedFile = this.newFilename && !this.isMultiple 
      ? this.renameFile(file, this.newFilename) 
      : file;

    if (this.isMultiple) {
      this.files.push(processedFile);
    } else {
      this.files = [processedFile];
    }
  }

  removeFile(index: number): void {
    this.files.splice(index, 1);
    if (this.uploadedFiles[index]) {
      this.uploadedFiles.splice(index, 1);
    }
  }
}