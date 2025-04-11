import { Component, Inject } from '@angular/core'; 
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog'; 
import { CommonModule } from '@angular/common'; 
import { FormsModule } from '@angular/forms'; 
import { MaterialModules } from '../../../../material.module';

export interface TemplateVariable { 
	name: string; 
	type: string; 
	desc?: string; 
	charLimit: number;
	constraints: string;
	value?: string; 
	fields: Array<TemplateVariable>;
	loops: number;
}

@Component({ 
	selector: 'app-variable-metadata-dialog', 
	standalone: true, 
	imports: [CommonModule, FormsModule, MaterialModules], 
	templateUrl: './variable-metadata-dialog.component.html', 
	styleUrls: ['./variable-metadata-dialog.component.scss'] 
}) 
export class VariableMetadataDialogComponent { 
	variables: TemplateVariable[] = [];
	constructor( 
		public dialogRef: MatDialogRef<VariableMetadataDialogComponent>, 
		@Inject(MAT_DIALOG_DATA) public data: any 
	) {
		this.variables = data.vars;

		const oldVars = data.oldVars
		if(oldVars){
			for (var i = 0; i < this.variables.length; i++) {
				for (var j = 0; j < oldVars.length; j++) {
					if(oldVars['j']['name']===this.variables[i]['name']){
						this.variables[i] = oldVars['j'];
					}
				}
			}	
		}		
	}

	onSave() { 
		this.dialogRef.close(this.variables); 
	}

	onCancel() { this.dialogRef.close(); }

	onDelete(index: number) { this.variables.splice(index, 1); } 
}