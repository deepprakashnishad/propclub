import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormArray, FormControl } from '@angular/forms';

import { MaterialModules } from './../../../material.module';
import { SharedModule } from '../../shared.module';

@Component({
  selector: 'app-dynamic-form',
  standalone: true,
  imports: [MaterialModules, SharedModule],
  templateUrl: './dynamic-form.component.html',
  styleUrls: ['./dynamic-form.component.scss']
})
export class DynamicFormComponent implements OnInit {
  form: FormGroup;
  @Input() fields: any[] = [];
  @Input() buttons: { label: string, color?: string, type: string }[] = [];
  @Input() resetVisible = true;
  @Input() resetLabel = 'Reset';
  @Input() resetColor = 'warn';

  @Output() formEvent = new EventEmitter<{ type: string, values: any }>();

  private initialValues: any = {};

  constructor(private fb: FormBuilder) {}

  minSelectedCheckboxes(min = 1) {
    const validator = (formArray: FormArray) => {
      const totalSelected = formArray.controls
        .map(control => control.value)
        .reduce((prev, next) => next ? prev + 1 : prev, 0);
      return totalSelected >= min ? null : { required: true };
    };
    return validator;
  }

  ngOnInit(): void {
    this.createForm(this.fields);
    this.initialValues = this.form.value;

    this.form.statusChanges.subscribe(status => {
      console.log('Form status:', status);
      console.log('Form valid:', this.form.valid);
      console.log('Form value:', this.form.value);
    });
  }

  createForm(fields: any[]): void {
    const group: any = {};
    
    fields.forEach(field => {
      if (field.fieldType === 'checkbox') {
        // For checkboxes, we need to create a FormArray
        const checkboxControls = field.options.map(option => {
          const isChecked = field.default_value?.includes(option) || false;
          return new FormControl(isChecked);
        });
        group[field.fieldName] = this.fb.array(
          checkboxControls,
          field.isMandatory ? this.minSelectedCheckboxes(1) : null
        );
      } else if (field.fieldType === 'datetime') {
        // For datetime, we split into date and time controls
        const initialDate = field.default_value ? new Date(field.default_value) : null;
        group[field.fieldName + '_date'] = [initialDate, field.isMandatory ? Validators.required : null];
        group[field.fieldName + '_time'] = [
          initialDate ? 
            `${initialDate.getHours().toString().padStart(2, '0')}:${initialDate.getMinutes().toString().padStart(2, '0')}` : 
            '',
          field.isMandatory ? Validators.required : null
        ];
      } else {
        // For all other field types
        group[field.fieldName] = [
          field.default_value || (field.fieldType === 'date' && field.default_value ? new Date(field.default_value) : null) || '',
          field.isMandatory ? Validators.required : null
        ];
      }
    });
    
    this.form = this.fb.group(group);
  }

  handleButtonClick(type: string) {
    // Combine datetime fields before emitting
    const formValue = {...this.form.value};
    
    this.fields.forEach(field => {
      if (field.fieldType === 'datetime') {
        const datePart = formValue[field.fieldName + '_date'];
        const timePart = formValue[field.fieldName + '_time'];
        
        if (datePart && timePart) {
          const [hours, minutes] = timePart.split(':').map(Number);
          const combinedDate = new Date(datePart);
          combinedDate.setHours(hours);
          combinedDate.setMinutes(minutes);
          formValue[field.fieldName] = combinedDate;
        }
        
        // Remove the temporary fields
        delete formValue[field.fieldName + '_date'];
        delete formValue[field.fieldName + '_time'];
      }
    });
    
    this.formEvent.emit({ type, values: formValue });
  }

  onCheckboxChange(event: any, fieldName: string, option: string) {
    const formArray = this.form.get(fieldName) as FormArray;
    const index = this.fields.find(f => f.fieldName === fieldName)?.options.indexOf(option);
    
    if (index !== -1) {
      formArray.at(index).setValue(event.checked);
    }
  }

  resetForm(): void {
    this.form.reset(this.initialValues);
  }
}