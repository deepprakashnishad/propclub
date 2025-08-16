import { Routes } from '@angular/router';
import {AuthGuardService} from './services/auth-services/auth-guard.service';

import { HomeComponent } from './pages/home/home.component';
import { JoinUsComponent } from './pages/join-us/join-us.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { AddEditPropertyComponent } from './pages/property/add-edit-property/add-edit-property.component';
import { PropertyViewerComponent } from './pages/property/property-viewer/property-viewer.component';
import { PropertyListComponent } from './pages/property/property-list/property-list.component';
import { AiBlogGeneratorComponent } from './pages/ai-blog-generator/ai-blog-generator.component';
import { DynamicFormComponent } from './pages/document-builder/dynamic-form.component';
import { ToolComponent } from './pages/document-builder/tool/tool.component';
import { DocumentEditorWrapperComponent } from './pages/document-builder/document-editor-wrapper/document-editor-wrapper.component';
import { RegisterTemplateComponent } from './pages/website-generator/register-template/register-template.component';
import { TemplateListComponent } from './pages/website-generator/template-list/template-list.component';
import { GenerateFromTemplateComponent } from './pages/website-generator/generate-from-template/generate-from-template.component';
import { WebsiteGeneratorLandingComponent } from './pages/website-generator/website-generator-landing/website-generator-landing.component';
import { FormComponent } from './pages/website-generator/website-form/form.component';
import { HtmlEditorWrapperComponent } from './pages/website-generator/html-editor-wrapper/html-editor-wrapper.component';
import { HtmlEditorPreviewComponent } from './components/html-editor-preview/html-editor-preview.component';

//Library
import { SubjectManagerComponent } from './pages/edtech/subject-manager/subject-manager.component';
import { TopicManagementComponent } from './pages/edtech/topic-management/topic-management.component';
import { TopicLevelManagementComponent } from './pages/edtech/topic-level-management/topic-level-management.component';
import { ContentComponent } from './pages/edtech/content/content.component';
import { LandingComponent } from './pages/edtech/landing/landing.component';
import { TopicListComponent } from './pages/edtech/topic-list/topic-list.component';

export const routes: Routes = [
  { path: '', component: LandingComponent },
  { 
    path: 'edtech/subjects/:subjectId/topic-list-viewer', 
    component: TopicListComponent,
    canActivate: [],
    data: {title: 'Topics', permissions: []}
  },
  { path: 'login', component: JoinUsComponent },
  { 
    path: 'dashboard', 
    component: DashboardComponent, 
    canActivate: [AuthGuardService],
    data: {title: 'Create Component', permissions: [], isLoggedIn: true}
  },
  { 
    path: 'add-edit-property', 
    component: AddEditPropertyComponent,
    canActivate: [AuthGuardService],
    data: {title: 'Create Component', permissions: [], isLoggedIn: true}
  },
  { 
    path: 'add-edit-property/:id', 
    component: AddEditPropertyComponent,
    canActivate: [AuthGuardService],
    data: {title: 'Add/Edit Property', permissions: [], isLoggedIn: true}
  },
  { path: 'property-viewer/:id', component: PropertyViewerComponent },
  { path: 'property-list', component: PropertyListComponent },
  { 
    path: 'blogger', 
    component: AiBlogGeneratorComponent,
    canActivate: [AuthGuardService],
    data: {title: 'Create Blog', permissions: [], isLoggedIn: true}
  },
  { 
    path: 'document-info-collector', 
    component: ToolComponent,
    canActivate: [AuthGuardService],
    data: {title: 'User Info', permissions: [], isLoggedIn: true}
  },
  { 
    path: 'document-info-collector/:toolId', 
    component: ToolComponent,
    canActivate: [AuthGuardService],
    data: {title: 'User Info', permissions: [], isLoggedIn: true}
  },
  { 
    path: 'document/editor', 
    component: DocumentEditorWrapperComponent,
    data: {title: 'Document Editor', permissions: [], isLoggedIn: true}
  },
  { 
    path: 'website/register-template', 
    component: RegisterTemplateComponent,
    canActivate: [AuthGuardService],
    data: {title: 'Register Template', permissions: ["UPDATE_TEMPLATE"], isLoggedIn: true}
  },
  { 
    path: 'website/register-template/:id', 
    component: RegisterTemplateComponent,
    data: {title: 'Register Template', permissions: ["UPDATE_TEMPLATE"], isLoggedIn: true} 
  },
  { path: 'website/list-template', component: TemplateListComponent },
  { 
    path: 'website/generator-landing', 
    component: WebsiteGeneratorLandingComponent,
    data: {title: 'Register Template', permissions: [], isLoggedIn: true}
  },
  { 
    path: 'website/generate-from-template', 
    component: GenerateFromTemplateComponent,
    data: {title: 'Generate', permissions: [], isLoggedIn: true}
  },
  { 
    path: 'website/landing', 
    component: FormComponent,
    data: {title: 'Website Form', permissions: [], isLoggedIn: true}
  },
  { 
    path: 'website/preview', 
    component: HtmlEditorWrapperComponent,
    data: {title: 'Editor', permissions: [], isLoggedIn: true}
  },
  { 
    path: 'website/html-editor', 
    component: HtmlEditorPreviewComponent,
    data: {title: 'Html Editor', permissions: [], isLoggedIn: true}
  },
  { 
    path: 'subject', 
    canActivate: [AuthGuardService],
    component: SubjectManagerComponent,
    data: {title: 'Subject Manager', permissions: ["UPDATE_CONTENT"], isLoggedIn: true}
  },
  { 
    path: 'subjects/:subjectId/topics', 
    canActivate: [AuthGuardService],
    component: TopicManagementComponent,
    data: {title: 'Topic Manager', permissions: ["UPDATE_CONTENT"], isLoggedIn: true}
  },
  { 
    path: 'subjects/:subjectId/topics/:topicId/topicLevels', 
    canActivate: [AuthGuardService],
    component: TopicLevelManagementComponent,
    data: {title: 'Topic Manager', permissions: ["UPDATE_CONTENT"], isLoggedIn: true}
  },
  { 
    path: 'edtech/content-tree/:topicLevelId', 
    component: ContentComponent,
    canActivate: [AuthGuardService],
    data: {title: 'Content Manager', permissions: ["UPDATE_CONTENT"], isLoggedIn: true}
  },
];
