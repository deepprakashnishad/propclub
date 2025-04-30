import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';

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

  ngOnInit(): void {
    this.createForm(this.fields);
  }

  createForm(fields: any[]): void {
    const group = {};
    fields.forEach(field => {
      if (field.fieldType === 'checkbox') {
        group[field.fieldName] = [field.default_value || []];
      } else {
        group[field.fieldName] = field.isMandatory
          ? [field.default_value || '', Validators.required]
          : [field.default_value || ''];
      }
    });
    this.form = this.fb.group(group);
  }

  handleButtonClick(type: string) {
    this.formEvent.emit({ type, values: this.form.value });
  }

  resetForm(): void {
    this.form.reset(this.initialValues);
  }

  onCheckboxChange(event: any, fieldName: string, option: string) {
    const current = this.form.value[fieldName] || [];
    if (event.checked) {
      current.push(option);
    } else {
      const index = current.indexOf(option);
      if (index !== -1) current.splice(index, 1);
    }
    this.form.get(fieldName)?.setValue([...current]);
  }
}
