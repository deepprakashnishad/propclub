import { RenderMode, ServerRoute } from '@angular/ssr';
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
import { FormComponent } from './pages/website-generator/website-form/form.component';
import { HtmlEditorWrapperComponent } from './pages/website-generator/html-editor-wrapper/html-editor-wrapper.component';


export const serverRoutes: ServerRoute[] = [
  {
    path: '**',
    renderMode: RenderMode.Prerender
  },
  /*{
    path: 'add-edit-property',
    renderMode: RenderMode.Prerender // Static route – safe to prerender
  },
  {
    path: 'website/register-template/:id',
    renderMode: RenderMode.Server
  },
  {
    path: 'add-edit-property/:id',
    renderMode: RenderMode.Server
  },
  {
    path: 'property-viewer/:id',
    renderMode: RenderMode.Server
  }*/
];
