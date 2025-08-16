import { Component, Input, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { SharedModule } from '../../../shared.module';
import { MaterialModules } from './../../../../material.module';
import { NotifierService } from '../../../services/notifier.service';
import { MatTreeModule, MatTreeNestedDataSource } from '@angular/material/tree';
import { MatMenuModule } from '@angular/material/menu';
import { NestedTreeControl } from '@angular/cdk/tree';
import { ActivatedRoute } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { Content, ContentNode } from './content';
import { ContentService } from './content.service';
// import { HtmlEditorSidebarComponent } from './../../../components/html-editor-sidebar/html-editor-sidebar.component'

@Component({
  selector: 'app-content',
  standalone: true,
  imports: [
    MaterialModules, SharedModule, MatTreeModule, MatMenuModule
  ],
  templateUrl: './content.component.html',
  styleUrls: ['./content.component.scss']
})
export class ContentComponent implements OnInit {
  topicLevelId!: string;

  treeControl = new NestedTreeControl<ContentNode>(node => node.children);
  private _data = new BehaviorSubject<ContentNode[]>([]);

  // Update the dataSource to use the BehaviorSubject
  dataSource = new MatTreeNestedDataSource<ContentNode>();

  selectedContent: any = null;
  contentForm!: FormGroup;
  selectedNode!: ContentNode;

  expansionState = new Map<string, boolean>();

  showEditor = false;
  htmlContent = '<p>Initial content</p>';

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private contentService: ContentService,
    private notifier: NotifierService,
  ) {
    this._data.subscribe(data => {
      this.dataSource.data = data;
    });
  }

  ngOnInit() {
    this.topicLevelId = this.route.snapshot.paramMap.get('topicLevelId')!;
    this.initForm();
    this.loadContentTree();
  }

  hasChild = (_: number, node: ContentNode) => {
    const hasChildren = !!node.children && node.children.length > 0;
    if (hasChildren) {
      // Initialize expansion state if not set
      if (!this.expansionState.has(node.id)) {
        this.expansionState.set(node.id, false);
      }
    }
    return hasChildren;
  };

  onContentSaved(newContent) {
    this.htmlContent = newContent;
    this.showEditor = false;
  }

  initForm() {
    this.contentForm = this.fb.group({
      subtopic: [''],
      source: ['Manual'],
      language: ['English'],
      estimatedTimeMin: [''],
      text: [''],
      urls: this.fb.array([]),
      assets: this.fb.group({
        imgs: [[]],
        vids: [[]],
        pdfs: [[]]
      }),
      parentContent: [null],
      topicLevel: [this.topicLevelId]
    });
  }

  toggleNode(node: ContentNode) {
    // Track expansion state manually
    const isExpanded = this.expansionState.get(node.id) ?? false;
    this.expansionState.set(node.id, !isExpanded);

    // Synchronize with treeControl
    if (!isExpanded) {
      this.treeControl.expand(node);
    } else {
      this.treeControl.collapse(node);
    }
  }

  get urls(): FormArray {
    return this.contentForm.get('urls') as FormArray;
  }

  addUrl() {
    this.urls.push(this.fb.group({
      title: [''],
      description: [''],
      url: ['']
    }));
  }

  removeUrl(index: number) {
    this.urls.removeAt(index);
  }

  loadContentTree() {
    this.contentService.getContentTree(this.topicLevelId).subscribe(data => {
      const nodes = this.mapToContentNodes(data);
      this._data.next(nodes);
      
      setTimeout(() => {
        this.treeControl.dataNodes = nodes;
        // Initialize all nodes as collapsed
        nodes.forEach(node => {
          this.expansionState.set(node.id, false);
          this.treeControl.collapse(node);
        });
      });
    });
  }

  mapToContentNodes(contents: Content[]): ContentNode[] {
    return contents.map(content => ({
      id: content.id!,
      subtopic: content.subtopic,
      data: content,
      children: content.childContents ? this.mapToContentNodes(content.childContents) : []
    }));
  }

  onSelectNode(node: ContentNode) {
    this.selectedContent = node.data;
    this.selectedContent = this.selectedContent.data;
    this.contentForm.patchValue(this.selectedContent);
    this.urls.clear();
    this.selectedContent.urls?.forEach((url: any) => {
      this.urls.push(this.fb.group({
        title: [url.title],
        description: [url.description],
        url: [url.url]
      }));
    });
  }

  onSave() {
    const payload = this.contentForm.value;
    if (this.selectedContent?.id) {
      payload['id'] = this.selectedContent.id;

      this.contentService.update(this.selectedContent.id, payload).subscribe((res) => {
        if(res['success']){
          this.loadContentTree();
          this.notifier.success("Content updated successfully");
          this.selectedContent = res['content'];
        }else{
          this.notifier.error("Failed to update content");
        }
      });
    } else {
      this.contentService.create(this.topicLevelId, payload).subscribe((res) => {
        if(res['success']){
          this.loadContentTree();  
          this.notifier.success("Content added successfully");
          this.selectedContent = res['content'];
        }else{
          this.notifier.error("Failed to add content");
        }
      });
    }
  }

  addRootContent() {
    this.selectedContent = null;
    this.contentForm.reset({
      language: 'English',
      source: 'Manual',
      assets: {
        imgs: [],
        vids: [],
        pdfs: []
      },
      topicLevel: this.topicLevelId
    });
    this.urls.clear();
  }

  addSibling(node: ContentNode) {
    this.addChild(node.data.parentContent ? { id: node.data.parentContent } as any : node);
  }

  addChild(node: ContentNode) {
    this.selectedContent = null;
    this.contentForm.reset({
      language: 'English',
      source: 'Manual',
      assets: {
        imgs: [],
        vids: [],
        pdfs: []
      },
      parentContent: node.id,
      topicLevel: this.topicLevelId
    });
    this.urls.clear();
  }

  deleteContent(contentId: string) {
    if (!confirm('Are you sure you want to delete this content?')) return;

    this.contentService.delete(contentId).subscribe(() => {
      this.loadContentTree();
      this.selectedContent = null;
      this.contentForm.reset();
    });
  }

  selectNode(node: ContentNode) {
    this.selectedNode = node;
  }

  assetsUploaded(event: any) {
    const current = this.selectedContent;
    const updatedAssets = {
      ...current.assets,
      [event.type]: [...(current.assets?.[event.type] ?? []), event]
    };
    this.selectedContent = { ...current, assets: updatedAssets };
    this.contentService.update(this.selectedContent.id!, this.selectedContent).subscribe(res => {
      this.notifier.success('Assets updated');
    });
  }
}
