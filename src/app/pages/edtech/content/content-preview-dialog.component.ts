import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MaterialModules } from './../../../../material.module';

@Component({
  selector: 'app-content-preview-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MaterialModules],
  template: `
    <div class="preview-dialog">
      <div class="toolbar">
        <h2>Content Preview</h2>
        <button mat-icon-button color="warn" (click)="close()">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <div class="preview-body" [innerHTML]="data.htmlContent"></div>
    </div>
  `,
  styles: [`
    .preview-dialog {
      height: 100vh;
      width: 100vw;
      display: flex;
      flex-direction: column;
      background: #fff;
      overflow: hidden;
    }

    .toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px;
      background: #1976d2;
      color: white;
    }

    .preview-body {
      flex: 1;
      padding: 24px;
      overflow-y: auto;
      font-size: 16px;
      line-height: 1.6;
    }

    .preview-body img,
    .preview-body video {
      max-width: 100%;
      height: auto;
    }
  `]
})
export class ContentPreviewDialogComponent {
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: { htmlContent: string },
    private dialogRef: MatDialogRef<ContentPreviewDialogComponent>
  ) {}

  close() {
    this.dialogRef.close();
  }
}
