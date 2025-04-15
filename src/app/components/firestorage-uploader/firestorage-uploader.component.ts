import { Component, OnInit, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Storage, ref, uploadBytesResumable, getDownloadURL } from '@angular/fire/storage';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import {Cloudinary, CloudinaryImage} from '@cloudinary/url-gen';
import { catchError } from 'rxjs/operators';

import { createClient } from '@supabase/supabase-js';

import { HttpClient } from '@angular/common/http';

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
  @Input() type: string = "firestorage";

  img!: CloudinaryImage;

  private storage = inject(Storage);
  
  percentage: BehaviorSubject<number> = new BehaviorSubject<number>(0);
  downloadURL: string;
  @Output() imageUploaded: EventEmitter<string|void> = new EventEmitter();



  constructor(
    private http: HttpClient
  ) { }

  ngOnInit() {
    if(this.type==="firestorage"){
      this.startUpload();  
    }else if(this.type==="cloudinary"){
      this.uploadToCloudinary();
    }/*else if(this.type==="supbase"){
      this.uploadToSupabase();
    }*/
    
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

  /*async uploadToSupabase(){
    const filePath = `${new Date().getTime()}-${this.file.name}`;
    const { data, error } = await supabase.storage
      .from('flipnetpro')
      .upload('path/to/file', this.file, {
        cacheControl: '3600',
        upsert: false,
        contentType: this.file.type
      });

    if (error) {
      console.error('Upload error:', error);
    }
    return data;
  }*/

  uploadToCloudinary(){
    if (!this.file) return;

    /*cldInstance.uploader.image_upload_tag('image_id', { return_delete_token: 1 });

    return;*/

    const formData = new FormData();
    formData.append('file', this.file);
    formData.append('upload_preset', 'your-upload-preset'); // Set this in Cloudinary

    this.http.post('https://api.cloudinary.com/v1_1/dgkksivtb/image/upload', formData).pipe(
      catchError(this.handleError('Get Token', null))
    );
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
