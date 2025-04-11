import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { JoinUsComponent } from './pages/join-us/join-us.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { AddEditPropertyComponent } from './pages/property/add-edit-property/add-edit-property.component';
import { PropertyViewerComponent } from './pages/property/property-viewer/property-viewer.component';
import { AiBlogGeneratorComponent } from './pages/ai-blog-generator/ai-blog-generator.component';
import { RegisterTemplateComponent } from './pages/website-generator/register-template/register-template.component';
import { TemplateListComponent } from './pages/website-generator/template-list/template-list.component';
import { GenerateFromTemplateComponent } from './pages/website-generator/generate-from-template/generate-from-template.component';
import { WebsiteGeneratorLandingComponent } from './pages/website-generator/website-generator-landing/website-generator-landing.component';
import { CreateBusinessDialogComponent } from './pages/website-generator/create-business-dialog/create-business-dialog.component';
import { FormComponent } from './pages/website-generator/website-form/form.component';
import { WebPagePreviewComponent } from './pages/website-generator/web-page-preview/web-page-preview.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: JoinUsComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'add-edit-property', component: AddEditPropertyComponent },
  { path: 'add-edit-property/:id', component: AddEditPropertyComponent },
  { path: 'property-viewer/:id', component: PropertyViewerComponent },
  { path: 'blogger', component: AiBlogGeneratorComponent },
  { path: 'website/register-template', component: RegisterTemplateComponent },
  { path: 'website/register-template/:id', component: RegisterTemplateComponent },
  { path: 'website/list-template', component: TemplateListComponent },
  { path: 'website/create-business', component: CreateBusinessDialogComponent },
  { path: 'website/generator-landing', component: WebsiteGeneratorLandingComponent },
  { path: 'website/generate-from-template', component: GenerateFromTemplateComponent },
  { path: 'website/landing', component: FormComponent },
  { path: 'website/preview', component: WebPagePreviewComponent}
];
