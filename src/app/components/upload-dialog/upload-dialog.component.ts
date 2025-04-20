// upload-dialog.component.ts
import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { UploaderComponent } from './../uploader/uploader.component';

@Component({
  selector: 'app-upload-dialog',
  standalone: true,
  imports: [UploaderComponent],
  templateUrl: './upload-dialog.component.html'
})
export class UploadDialogComponent {
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: { uploadPath: string, isMultiple: boolean },
    private dialogRef: MatDialogRef<UploadDialogComponent>
  ) {}

  // Called when files are uploaded
  assetsUploaded(uploadedFiles: any, type: string) {
    this.dialogRef.close({ uploadedFiles, type });
  }
}
