// topic-list.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTreeModule, MatTreeFlatDataSource, MatTreeFlattener } from '@angular/material/tree';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { FlatTreeControl } from '@angular/cdk/tree';
import { Topic, TopicService } from './../topic-management/topic.service';
import { AssetModalService } from '../content/asset-modal/asset-modal.service';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';

/*interface Topic {
  id: string;
  createdAt: number;
  updatedAt: number;
  order: number;
  subject: string;
  name: string;
  description: string;
  topicLevels: TopicLevel[];
}
*/
interface TopicLevel {
  id: string;
  createdAt: number;
  updatedAt: number;
  label: string;
  learningObjectives: string;
  expectedProficiency: number;
  isOptional: boolean;
  estimatedStudyTimeMin: number;
  order: number;
  searchTags: string;
  topic: string;
  level: number;
  assets: {
    imgs: any[];
    vids: any[];
    pdfs: any[];
  };
}

interface FlatNode {
  expandable: boolean;
  name: string;
  level: number;
  id: string;
  isTopicLevel: boolean;
  assets: any;
}

@Component({
  selector: 'app-topic-list',
  standalone: true,
  imports: [CommonModule, MatTreeModule, MatIconModule, MatButtonModule, MatCardModule],
  templateUrl: './topic-list.component.html',
  styleUrls: ['./topic-list.component.scss']
})
export class TopicListComponent implements OnInit {

  subjectId: string;
  private routeSub!: Subscription;


  private _transformer = (node: any, level: number) => {
    return {
      expandable: !!node.topicLevels && node.topicLevels.length > 0,
      name: node.label || node.name,
      level: level,
      id: node.id,
      isTopicLevel: !!node.label, // Topic levels have 'label' property
      assets: node.assets
    };
  };

  treeControl = new FlatTreeControl<FlatNode>(
    node => node.level,
    node => node.expandable
  );

  treeFlattener = new MatTreeFlattener(
    this._transformer,
    node => node.level,
    node => node.expandable,
    node => node.topicLevels || []
  );

  dataSource = new MatTreeFlatDataSource(this.treeControl, this.treeFlattener);

  constructor(
    private topicService: TopicService,
    private assetModalService: AssetModalService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.routeSub = this.route.params.subscribe(params => {
      this.subjectId = params['subjectId'];
      this.loadTopics();
    });
  }

  ngOnDestroy(): void {
    if (this.routeSub) {
      this.routeSub.unsubscribe();
    }
  }

  loadTopics(): void {
    this.topicService.getAll(this.subjectId).subscribe(res => {
      this.dataSource.data = res;
    });
  }

  hasChild = (_: number, node: FlatNode) => node.expandable;

  viewResources(assets: any): void {
    if (!assets) return;
    
    const allAssets = [
      ...(assets.pdfs || []),
      ...(assets.imgs || []),
      ...(assets.vids || [])
    ];
    
    if (allAssets.length > 0) {
      this.assetModalService.open(allAssets);
    }
  }

  getLevelBadge(node: FlatNode): string {
    return node.isTopicLevel ? `Level ${node.level}` : 'Topic';
  }
}