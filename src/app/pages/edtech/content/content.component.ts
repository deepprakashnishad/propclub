import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, Validators } from '@angular/forms';
import { SharedModule } from '../../../shared.module';
import { MaterialModules } from './../../../../material.module';
import { NotifierService } from '../../../services/notifier.service';
import { MatTreeModule, MatTreeNestedDataSource } from '@angular/material/tree';
import { MatMenuModule } from '@angular/material/menu';
import { EditorComponent } from '@tinymce/tinymce-angular';
import { NestedTreeControl } from '@angular/cdk/tree';
import { ActivatedRoute, Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { Content, ContentNode } from './content';
import { MatDialog } from '@angular/material/dialog';
import { ContentPreviewDialogComponent } from './content-preview-dialog.component';
import { ContentService } from './content.service';
import { MatChipsModule } from '@angular/material/chips';

@Component({
  selector: 'app-content',
  standalone: true,
  imports: [
    MaterialModules,
    SharedModule,
    MatTreeModule,
    MatChipsModule,
    MatMenuModule,
    FormsModule,
    EditorComponent
  ],
  templateUrl: './content.component.html',
  styleUrls: ['./content.component.scss']
})
export class ContentComponent implements OnInit {
  topicLevelId!: string;

  // --- TinyMCE editor ---
  htmlContent = '<p>Initial content</p>';
  previewHtml = "";

  init: EditorComponent['init'] = {
    base_url: '/tinymce',
    height: 500,
    menubar: true,
    plugins: 'link image media code',
    statusbar: false,
    resize: false
  };

  // --- Tree data ---
  treeControl = new NestedTreeControl<ContentNode>(node => node.children);
  private _data = new BehaviorSubject<ContentNode[]>([]);
  dataSource = new MatTreeNestedDataSource<ContentNode>();
  expansionState = new Map<string, boolean>();

  // --- Content management ---
  contentForm!: FormGroup;
  selectedContent: any = null;
  selectedNode!: ContentNode;
  usefulCommands: string[] = [];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private contentService: ContentService,
    private notifier: NotifierService,
    private dialog: MatDialog,
    private router: Router
  ) {
    this._data.subscribe(data => (this.dataSource.data = data));
    const nav = this.router.getCurrentNavigation();
    const state = nav?.extras?.state;
    console.log(state);
  }

  openPreview() {
    console.log(this.htmlContent)
    this.dialog.open(ContentPreviewDialogComponent, {
      data: { htmlContent: this.htmlContent },
      width: '100vw',
      height: '100vh',
      maxWidth: '100vw',
      panelClass: 'fullscreen-dialog'
    });
  }
  ngOnInit() {
    this.topicLevelId = this.route.snapshot.paramMap.get('topicLevelId')!;
    this.initForm();
    this.loadContentTree();
  }

  // ✅ Simplified form initialization (no assets, no URLs)
  initForm() {
    this.contentForm = this.fb.group({
      subtopic: ['', Validators.required],
      language: ['', Validators.required],
      estimatedTimeMin: ['', Validators.required],
      outputType: ['', Validators.required],
      contentStructureType: ['', Validators.required]
    });

  }

  // ✅ Tree helpers
  hasChild = (_: number, node: ContentNode) => {
    const hasChildren = !!node.children && node.children.length > 0;
    if (hasChildren && !this.expansionState.has(node.id)) {
      this.expansionState.set(node.id, false);
    }
    return hasChildren;
  };

  toggleNode(node: ContentNode) {
    const isExpanded = this.expansionState.get(node.id) ?? false;
    this.expansionState.set(node.id, !isExpanded);
    isExpanded ? this.treeControl.collapse(node) : this.treeControl.expand(node);
  }

  // ✅ Load tree data
  loadContentTree() {
    this.contentService.getContentTree(this.topicLevelId).subscribe(data => {
      const nodes = this.mapToContentNodes(data);
      this._data.next(nodes);

      setTimeout(() => {
        this.treeControl.dataNodes = nodes;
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
      children: content.childContents
        ? this.mapToContentNodes(content.childContents)
        : []
    }));
  }

  // ✅ Node selection → populate form
  onSelectNode(node: ContentNode) {
    this.selectedContent = node.data;
    this.selectedContent = this.selectedContent.data ?? this.selectedContent;
    this.contentForm.patchValue(this.selectedContent);
  }

  // ✅ Save (create/update)
  onSave() {
    const payload = this.contentForm.value;
    // store current editor HTML to this page
    this.pageHtmlContent[this.currentPage] = this.htmlContent;

    // mark saved
    this.savedStatus[this.currentPage] = true;
    // if (this.selectedContent?.id) {
    //   payload['id'] = this.selectedContent.id;
    //   this.contentService.update(this.selectedContent.id, payload).subscribe(res => {
    //     if (res['success']) {
    //       this.loadContentTree();
    //       this.notifier.success('Content updated successfully');
    //       this.selectedContent = res['content'];
    //     } else {
    //       this.notifier.error('Failed to update content');
    //     }
    //   });
    // } else {
    //   this.contentService.create(this.topicLevelId, payload).subscribe(res => {
    //     if (res['success']) {
    //       this.loadContentTree();
    //       this.notifier.success('Content added successfully');
    //       this.selectedContent = res['content'];
    //     } else {
    //       this.notifier.error('Failed to add content');
    //     }
    //   });
    // }
  }

  // ✅ Add new root content
  addRootContent() {
    this.selectedContent = null;
    this.contentForm.reset({
      language: 'English',
      topicLevel: this.topicLevelId
    });
  }

  // ✅ Add sibling or child content
  addSibling(node: ContentNode) {
    this.addChild(
      node.data.parentContent
        ? ({ id: node.data.parentContent } as any)
        : node
    );
  }

  addChild(node: ContentNode) {
    this.selectedContent = null;
    this.contentForm.reset({
      language: 'English',
      parentContent: node.id,
      topicLevel: this.topicLevelId
    });
  }

  contentItems: any[] = [];
  currentPage = 0;
  showContentItems = false;
  savedStatus: boolean[] = [];
  pageHtmlContent: string[] = [];

  fetchContent() {
    const payload = this.contentForm.value;
    console.log('Fetching content from API...', payload);

    this.contentService.getContentFromApi({
      "subject": "Problem Solving & Logical Thinking",
      "topic": "Discovering Patterns Everywhere",
      "subtopic": "Understanding Patterns",
      "level": 4,
      "language": "English",
      "contentStructureType": "conceptual_flow",
      "estimatedTimeInMin": 60,
      "outputType": "explanation"
    }).subscribe((res: any) => {
      console.log(res.content);
      this.contentItems = res.content;   // Store array
      this.currentPage = 0;                   // Reset page
      this.showContentItems = true;
      this.savedStatus = this.contentItems.map(() => false);
      this.pageHtmlContent = this.contentItems.map((_, index) => "page " + index);
      this.htmlContent = this.pageHtmlContent[0];
    });
  }

  // ✅ Delete content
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

  goPrev() {
    if (this.currentPage > 0) {
      this.currentPage--;
      this.htmlContent = this.pageHtmlContent[this.currentPage];
    }
  }

  goNext() {
    if (this.currentPage < this.contentItems.length - 1) {
      this.currentPage++;
      this.htmlContent = this.pageHtmlContent[this.currentPage];
      this.imagePrompts=[];
    }
  }

  imagePrompts: any[] = [];

  fetchImagePrompts() {

    this.contentService.getImagePrompts({
      "conceptTitle": "Types of Patterns: Exploring Repeating, Growing, and Shrinking Patterns",
      "detailedExplanation": "Patterns come in different forms that help us understand how things change or stay the same. Repeating patterns are like when you see the same sequence over and over, such as red-blue-red-blue. Growing patterns show an increase, like when you add one more block each time to build a tower. Shrinking patterns are the opposite, where things decrease or get smaller, such as drawing circles that are gradually getting tinier. Recognizing these patterns can help us solve problems and even create beautiful designs.",
      "keyPoints": [
        "Repeating patterns repeat in a predictable way.",
        "Growing patterns show an increase or change.",
        "Shrinking patterns involve a decrease or reduction.",
        "Patterns help us predict and understand changes in the world."
      ],
      "analogy": "Think of a growing pattern like a staircase where each step is higher than the previous one. It's like climbing a mountain where each level takes you higher.",
      "funFact": "Did you know that music often follows repeating patterns in songs? The chorus that repeats after each verse is a musical pattern that makes songs catchy and fun to sing along!",
      "storyboardHints": [
        "Show a sequence of colored blocks for repeating patterns",
        "Illustrate a tower of blocks growing taller for growing patterns",
        "Draw circles getting smaller and smaller for shrinking patterns"
      ],
      "recommendedMediaType": "Interactive visuals and hands-on activities",
      "estimatedReadingTime": "10 minutes"
    }).subscribe((res: any) => {
      console.log(res);
      this.imagePrompts = res?.imagePrompts?.imagePrompts || [];
    });
  }

  copyPrompt(prompt: string) {
    navigator.clipboard.writeText(prompt);
  }
}
