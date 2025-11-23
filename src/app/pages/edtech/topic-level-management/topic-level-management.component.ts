import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SharedModule } from '../../../shared.module';
import { MaterialModules } from './../../../../material.module';
import { NotifierService } from '../../../services/notifier.service';
import { TopicLevel, TopicLevelService } from './topic-level.service';

@Component({
  selector: 'app-topic-level',
  standalone: true,
  imports: [SharedModule, MaterialModules],
  templateUrl: './topic-level-management.component.html',
  styleUrl: './topic-level-management.component.scss'
})
export class TopicLevelManagementComponent implements OnInit {
  subjectId!: string;
  topicId!: string;
  topicLevels: TopicLevel[] = [];
  selectedLevel: TopicLevel = new TopicLevel();

  levelLabels: string[] = [
    'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5',
    'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10',
    'Class 11', 'Class 12', 'Novice', 'Basic',
    'Intermediate', 'Advanced', 'Expert', 'Professional'
  ];

  selectedLevelLabel: string = '';
  filteredLevelLabels: string[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private topicLevelService: TopicLevelService,
    private notifier: NotifierService
  ) { }

  ngOnInit(): void {
    this.subjectId = this.route.snapshot.paramMap.get('subjectId')!;
    this.topicId = this.route.snapshot.paramMap.get('topicId')!;
    this.loadTopicLevels();
    this.filteredLevelLabels = this.levelLabels.slice();
  }

  filterLevels(query: string): void {
    const lowerQuery = query.toLowerCase();
    this.filteredLevelLabels = this.levelLabels.filter(level =>
      level.toLowerCase().includes(lowerQuery)
    );
  }

  loadTopicLevels() {
    this.topicLevelService.getAll(this.topicId).subscribe(res => this.topicLevels = res);
  }

  resetForm() {
    this.selectedLevel = new TopicLevel();
  }

  saveLevel() {
    if (this.selectedLevel?.id) {
      this.topicLevelService.update(this.selectedLevel.id, this.selectedLevel).subscribe(res => {
        this.loadTopicLevels();
        this.notifier.success('Topic level updated successfully');
        this.resetForm();
      });
    } else {
      this.topicLevelService.create(this.topicId, this.selectedLevel).subscribe(res => {
        this.loadTopicLevels();
        this.notifier.success('Topic level created successfully');
        this.resetForm();
      });
    }
  }

  deleteLevel(id: string) {
    this.topicLevelService.delete(id).subscribe(() => {
      this.loadTopicLevels();
      this.resetForm();
      this.notifier.success('Topic level deleted');
    });
  }

  assetsUploaded(event: any) {
    const current = this.selectedLevel;
    this.selectedLevel = { ...current, assets: event };

    this.topicLevelService.update(this.selectedLevel.id!, this.selectedLevel).subscribe(res => {
      this.notifier.success('Assets updated');
    });
  }

  navigateTo(id: string, event: Event) {
    event.preventDefault();
    this.router.navigate([`/edtech/content-tree/${id}`], {
      state: {
        subjectId: this.subjectId,
        topicId: this.topicId,
        topicLevel: this.selectedLevel.level
      }
    });
  }
}
