// subject-manager.component.ts
import { Component, effect, inject, signal } from '@angular/core';
import { SharedModule } from '../../../shared.module';
import { MaterialModules } from './../../../../material.module';
import { FormBuilder } from '@angular/forms';
import { Validators } from '@angular/forms';
import { SubjectService, SubjectModel } from './subject.service';
import { NotifierService } from '../../../services/notifier.service';
import { AuthenticationService } from './../../../services/auth-services/authentication.service';

@Component({
  selector: 'app-subject-manager',
  standalone: true,
  imports: [
    SharedModule,
    MaterialModules
  ],
  templateUrl: './subject-manager.component.html',
  styleUrl: './subject-manager.component.scss'
})
export class SubjectManagerComponent {
  private fb = inject(FormBuilder);
  private subjectService = inject(SubjectService);
  private notifier = inject(NotifierService);
  private authService = inject(AuthenticationService);

  subjects = signal<SubjectModel[]>([]);
  selectedSubject = signal<SubjectModel | null>(null);

  subjectForm = this.fb.group({
    name: ['', Validators.required],
    description: [''],
    type: ['', Validators.required],
  });

  constructor() {
    this.loadSubjects();
  }

  loadSubjects() {
    this.subjectService.getAll().subscribe(data => this.subjects.set(data));
  }

  selectSubject(subject: SubjectModel) {
    this.selectedSubject.set(subject);
    this.subjectForm.setValue({
      name: subject.name,
      description: subject.description || '',
      type: subject.type || 'Book'
    });
  }

  resetForm() {
    this.subjectForm.reset();
    this.selectedSubject.set(null);
  }

  saveSubject() {
    if (this.subjectForm.invalid) return;
    const formValue = this.subjectForm.value;

    if (this.selectedSubject()) {
      this.subjectService
        .update(this.selectedSubject()!.id!, formValue as SubjectModel)
        .subscribe(() => {
          this.loadSubjects();
          this.resetForm();
          this.notifier.success(`Subject ${formValue['name']} has been updated successfully`);
        });
    } else {
      this.subjectService.create(formValue as SubjectModel).subscribe(() => {
        this.loadSubjects();
        this.resetForm();
        this.notifier.success(`Subject ${formValue['name']} has been created successfully`);
      });
    }
  }

  deleteSubject() {
    if (!this.selectedSubject()) return;
    this.subjectService.delete(this.selectedSubject()!.id!).subscribe(() => {
      this.loadSubjects();
      this.resetForm();
    });
  }

  assetsUploaded(event: any, type: 'imgs' | 'vids' | 'pdfs') {
    const current = this.selectedSubject(); // Get current value of the signal
    if (!current) return;

    // Ensure the assets object and target array exist
    const updatedAssets = {
      ...current.assets,
      [type]: [...(current.assets?.[type] ?? []), event]
    };

    const updatedSubject: SubjectModel = {
      ...current,
      assets: updatedAssets
    };

    // Update the signal
    this.selectedSubject.set(updatedSubject);

    // Persist changes
    this.subjectService.update(updatedSubject.id!, updatedSubject).subscribe(response => {
      console.log(response);
      if (response.success) {
        this.notifier.success("Subject updated successfully");
      } else {
        this.notifier.error("Subject could not be updated");
      }
    });
  }


}