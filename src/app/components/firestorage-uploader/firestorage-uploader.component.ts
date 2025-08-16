import { Component, OnInit, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Storage, ref, uploadBytesResumable, getDownloadURL } from '@angular/fire/storage';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import {Cloudinary, CloudinaryImage} from '@cloudinary/url-gen';
import { GeneralService } from './../../services/general.service';
import { catchError } from 'rxjs/operators';

import { createClient } from '@supabase/supabase-js';

import { HttpClient, HttpHeaders, HttpEventType } from '@angular/common/http';

// const supabase = createClient('https://xpdofdpodskmmihutfnl.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhwZG9mZHBvZHNrbW1paHV0Zm5sIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDM0MDU4ODUsImV4cCI6MjA1ODk4MTg4NX0.Be0LYUf2RNJOzCISNw8WKOPsL3HMTF8YCIkJzvZU3bQ');

@Component({
  imports: [CommonModule],
  standalone: true,
  selector: 'app-firestorage-uploader',
  templateUrl: './firestorage-uploader.component.html',
  styleUrls: ['./firestorage-uploader.component.scss']
})
export class FirestorageUploaderComponent implements OnInit {

  @Input() file: File;
  @Input() path: string;
  @Input() displayUploadedFiles: boolean = false;
  @Input() uploadServer: string = "firestorage";

  img!: CloudinaryImage;

  private storage = inject(Storage);
  
  percentage: BehaviorSubject<number> = new BehaviorSubject<number>(0);
  downloadURL: string;
  @Output() imageUploaded: EventEmitter<any> = new EventEmitter();

  cloudinaryUploadProgress: number | null = null;
  cloudinaryUrl: string | null = null;

  constructor(
    private http: HttpClient,
    private generalService: GeneralService
  ) { }

  ngOnInit() {
    if(this.uploadServer==="firestorage"){
      this.startUpload();  
    }else if(this.uploadServer==="cloudinary"){
      this.uploadToCloudinary();
    }else if(this.uploadServer==="backend"){
      this.uploadPdfToBackend();
    }
    
  }

  async startUpload(){
    if (this.file) {
      try {
        const downloadURL= await this.startUploadToFirebase(this.file, `uploads/${this.file.name}`);
        console.log('File uploaded! URL:', downloadURL);
        this.imageUploaded.emit(downloadURL);
      } catch (error) {
        console.error('Upload failed:', error);
      }
    }
  }

  uploadPdfToBackend() {
    if (!this.file) return;

    const formData = new FormData();
    formData.append('file', this.file);
    const sanitizedFilename = this.sanitizeFilename(this.file.name);
    formData.append('original_filename', sanitizedFilename);
    formData.append('path', `${this.path}/${sanitizedFilename}`); // Customize as needed

    this.http.post('http://localhost:1337/api/upload-pdf', formData, {
      headers: new HttpHeaders({
        AuthInterceptorSkipHeader: ''
      }),
      reportProgress: true,
      observe: 'events'
    }).subscribe({
      next: (event) => {
        if (event.type === HttpEventType.UploadProgress && event.total) {
          this.cloudinaryUploadProgress = Math.round((100 * event.loaded) / event.total);
        } else if (event.type === HttpEventType.Response) {
          const result = event.body as any;
          this.cloudinaryUrl = result.secure_url;
          console.log('PDF uploaded successfully:', this.cloudinaryUrl);
          this.cloudinaryUrl = result.secure_url;
          this.cloudinaryUploadProgress = null;

          // ✅ Emit the event just like in image upload
          this.imageUploaded.emit({
            downloadUrl: result.secure_url,
            filename: result.original_filename
          });
        }
      },
      error: (err) => {
        console.error('PDF upload failed:', err);
      }
    });
  }


  uploadToCloudinary() {
    if (!this.file) return;

    // Start progress tracking
    this.cloudinaryUploadProgress = 0;

    this.generalService.getCloudinarySignature(this.path).subscribe({
      next: (res) => {
        if (res.success && res.result) {
          const {
            signature,
            timestamp,
            apiKey,
            cloudName,
            folder
          } = res.result;

          const formData = new FormData();
          formData.append('file', this.file);
          formData.append('api_key', apiKey);
          formData.append('timestamp', timestamp.toString());
          formData.append('signature', signature);
          if (folder) {
            formData.append('folder', folder);
          }

          let resourceType = 'upload'; // default for images/videos
          // if (this.file?.type === 'application/pdf') {
          //   resourceType = 'raw';
          // }
          const uploadUrl = `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}`;

          // const uploadUrl = `https://api.cloudinary.com/v1_1/${cloudName}/upload`;

          this.http.post(uploadUrl, formData, {
            reportProgress: true,
            observe: 'events',
            headers: new HttpHeaders({
              AuthInterceptorSkipHeader:''
            })
          }).pipe(
            catchError(this.handleError('Cloudinary Upload', null))
          ).subscribe(event => {
            if (event.type === HttpEventType.UploadProgress && event.total) {
              this.cloudinaryUploadProgress = Math.round(100 * event.loaded / event.total);
            } else if (event.type === HttpEventType.Response) {
              console.log(event.body);
              this.cloudinaryUrl = event.body['secure_url'];
              this.cloudinaryUploadProgress = null;
              this.imageUploaded.emit({downloadUrl: this.cloudinaryUrl, "filename": event.body["original_filename"]});
              console.log('Upload successful:', this.cloudinaryUrl);
            }
          });

        } else {
          console.error("Error generating Cloudinary signature");
        }
      },
      error: (err) => {
        console.error('Signature request failed:', err);
      }
    });
  }


  async startUploadToFirebase(file: File, path: string): Promise<string | void> {
    if (!file) return;

    const storageRef = ref(this.storage, path);
    const uploadTask = uploadBytesResumable(storageRef, file);

    return new Promise((resolve, reject) => {
      uploadTask.on(
        'state_changed',
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          this.percentage.next(progress);
          console.log(`Upload is ${progress}% done`);
        },
        (error) => {
          console.error('Upload failed:', error);
          reject(error);
        },
        async () => {
          try {
            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
            resolve(downloadURL);
          } catch (error) {
            console.error('Error getting download URL:', error);
            reject(error);
          }
        }
      );
    });
  }

  /*startUpload() {
    if (!this.file) return;

    // Reference to storage bucket
    const storageRef = ref(this.storage, this.path);
    const uploadTask = uploadBytesResumable(storageRef, this.file);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        this.percentage.next(progress);
        console.log(`Upload is ${progress}% done`);
      },
      (error) => {
        console.error('Upload failed:', error);
      },
      async () => {
        try {
          this.downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          this.imageUploaded.emit(this.downloadURL);
        } catch (error) {
          console.error('Error getting download URL:', error);
        }
      }
    );
  }*/

  isActive(snapshot) {
    return snapshot.state === 'running' && snapshot.bytesTransferred < snapshot.totalBytes;
  }

  sanitizeFilename(name: string): string {
    return name
      .replace(/\.[^/.]+$/, '')               // Remove file extension (.pdf, etc.)
      .replace(/[^a-zA-Z0-9-_ ]/g, '')        // Remove special characters
      .replace(/\s+/g, '-')                   // Replace spaces with dashes
      .trim();
  }

  private handleError<T> (operation = 'operation', result?: T) {
    return (error: any): Observable<T> => {
      // Let the app keep running by returning an empty result.
      if (error instanceof ErrorEvent) {
        return throwError('Unable to submit request. Please check your internet connection.');
      } else {
        return throwError(error);
      }
    };
  }
}
