import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {UploaderComponent} from './../uploader/uploader.component';
import { MaterialModules } from './../../../material.module';
import { FormsModule} from '@angular/forms';
import { AssetCollection } from './asset.interface';
import { TruncatePipe } from './../../pipes/truncate.pipe';
import { NotifierService } from '../../services/notifier.service';
import {ShareComponent} from './../share/share.component';
import { Clipboard } from '@angular/cdk/clipboard';
import { MatBottomSheet } from '@angular/material/bottom-sheet';


export type FileType = 'pdfs' | 'imgs' | 'vids' | 'others';

@Component({
  selector: 'app-asset-manager',
  templateUrl: './asset-manager.component.html',
  styleUrls: ['asset-manager.component.scss'],
  standalone: true,
  imports: [TruncatePipe, ShareComponent, UploaderComponent, MaterialModules, FormsModule, CommonModule]
})
export class AssetManagerComponent {
  @Input() maxAllowedFileSize: number = 102400;
  @Input() uploadPath!: string;
  @Input() uploadServer: string = 'cloudinary';
  @Input() isMultiple: boolean = true;
  @Input() header: string = 'Upload PDFs, Images, and Videos';
  @Input() displayUploadedFiles: boolean = true;
  @Input() assets: any; // Consider creating an interface for this
  downloadUrl: string;
  filename: string;
  fileType: string;

  fileTypes: {value: FileType, viewValue: string}[] = [
    {value: 'pdfs', viewValue: 'PDF'},
    {value: 'imgs', viewValue: 'Image'},
    {value: 'vids', viewValue: 'Video'},
    {value: 'others', viewValue: 'Others'}
  ];
  
  @Output() assetsUploaded = new EventEmitter<any>();
  @Output() filenameUpdated = new EventEmitter<string>();

  private _bottomSheet = inject(MatBottomSheet);
  private clipboard = inject(Clipboard);
  private notifier = inject(NotifierService);


  ngOnInit() {
    console.log('FileTypes on init:', this.fileTypes); // Should show your 3 options
  }

  saveUrl(){
    if(!this.downloadUrl || !this.filename){
      this.notifier.error("Filename and url are required");
      return;
    }
    this.assetsUploaded.emit({'downloadUrl': this.downloadUrl, 'filename': this.filename, type: this.fileType});
    this.clear();
  }

  clear(){
    this.filename = "";
    this.downloadUrl = "";
  }

  filesUploaded(uploadEvent: any | any[]) {
    // Normalize to array
    const events = Array.isArray(uploadEvent) ? uploadEvent : [uploadEvent];
    
    // Create a clean copy of current assets
    const updatedAssets = { ...this.assets };
    
    // Process each upload event
    events.forEach(event => {
      if (!event?.type) {
        console.warn('Invalid upload event - missing type:', event);
        return;
      }
      
      // Initialize array if it doesn't exist
      if (!updatedAssets[event.type]) {
        updatedAssets[event.type] = [];
      }
      
      // Add new asset with consistent structure
      updatedAssets[event.type].push({
        downloadUrl: event.downloadUrl,
        uploadPath: event.uploadPath,
        filename: event.filename || this.getFilenameFromUrl(event.downloadUrl),
        type: event.type,
        createdAt: new Date().toISOString()
      });
    });
    
    // Emit the updated assets
    this.assetsUploaded.emit(updatedAssets);
  }

  // Helper to extract filename from URL
  private getFilenameFromUrl(url: string): string {
    try {
      const urlObj = new URL(url);
      const pathParts = urlObj.pathname.split('/');
      return pathParts[pathParts.length - 1];
    } catch {
      return url; // Return full URL if parsing fails
    }
  }

  onShare(data: any, event?: Event) {
    if (event) {
      event.stopPropagation();
      event.preventDefault();
    }
    try {
      const shareData = {
        whatsappContent: this.prepareWhatsappText(data),
        smsContent: `This is an excellent read.`,
        emailBody: this.prepareWhatsappText(data),
        emailSubject: `This is an excellent read.`,
        twitterContent: this.prepareWhatsappText(data),
        twitterHashTags: this.prepareWhatsappText(data),
        instagramContent: this.prepareWhatsappText(data)
      };

      this._bottomSheet.open(ShareComponent, {
        data: shareData,
        panelClass: 'custom-bottom-sheet' // Optional styling class
      });
      
    } catch (error) {
      console.error('Error opening share sheet:', error);
      this.notifier.error('Failed to open share options');
    }
  }

  prepareWhatsappText(data){
    var template = `I’ve shared a *${data.filename}* with you. Click the link below to view it:${data.downloadUrl}`;

    return template;
  }

  copyToClipboard(text: string, event?: Event) {
    if (event) {
      event.stopPropagation();
      event.preventDefault();
    }
    this.clipboard.copy(text);
    this.notifier.success('Copied to clipboard!');
  }
}
