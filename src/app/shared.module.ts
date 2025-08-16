import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule} from '@angular/forms';
import { MaterialModules } from './../material.module';
import { RouterModule } from '@angular/router';
import {TranslateModule} from "@ngx-translate/core";
import { UploaderComponent } from './components/uploader/uploader.component';
import { AssetManagerComponent } from './components/asset-manager/asset-manager.component';
import { LoadingButtonComponent } from './components/loading-button/loading-button.component';
import { SafeUrlPipe } from './pipes/safe-url.pipe';

@NgModule({
  	declarations: [],
  	imports: [
	  	CommonModule, 
	  	MaterialModules, 
	  	FormsModule, 
	  	ReactiveFormsModule, 
	  	RouterModule, 
	  	TranslateModule, 
	  	AssetManagerComponent,
	  	UploaderComponent,
	  	LoadingButtonComponent,
	  	SafeUrlPipe
	],
  	exports: [
  		CommonModule, 
  		MaterialModules, 
  		FormsModule, 
  		ReactiveFormsModule, 
  		RouterModule, 
  		TranslateModule, 
  		AssetManagerComponent,
  		UploaderComponent,
  		LoadingButtonComponent,
  		SafeUrlPipe
	], // Export so other modules can use it
})
export class SharedModule {}
