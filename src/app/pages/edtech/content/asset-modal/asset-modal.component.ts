// asset-modal.component.ts
import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { ClipboardModule } from '@angular/cdk/clipboard';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TruncatePipe } from './../../../../pipes/truncate.pipe';

@Component({
  selector: 'app-asset-modal',
  standalone: true,
  imports: [
    TruncatePipe,
    CommonModule,
    MatDialogModule,
    MatListModule,
    MatButtonModule,
    MatIconModule,
    ClipboardModule,
    MatTooltipModule,
    MatSnackBarModule
  ],
  templateUrl: './asset-modal.component.html',
  styleUrls: ['./asset-modal.component.scss']
})
export class AssetModalComponent {
  constructor(
    public dialogRef: MatDialogRef<AssetModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { assets: any[] },
    private snackBar: MatSnackBar
  ) {}

  // Add this to your component class
  getDisplayName(asset: any): string {
    // Return filename if exists
    if (asset.filename) return asset.filename;
    
    // Return the last part of uploadPath if exists
    if (asset.uploadPath) {
      return asset.uploadPath.split('/').pop() || asset.downloadUrl;
    }
    
    // Fallback to download URL
    return asset.downloadUrl;
  }

  shareAsset(asset: any, event: Event): void {
    event.stopPropagation();
    event.preventDefault();

    if (navigator.share) {
      navigator.share({
        title: this.getDisplayName(asset),
        url: asset.downloadUrl
      }).catch(console.error);
    } else {
      navigator.clipboard.writeText(asset.downloadUrl).then(() => {
        this.snackBar.open('Link copied to clipboard!', 'Close', {
          duration: 3000
        });
      });
    }
  }

  close(): void {
    this.dialogRef.close();
  }
}