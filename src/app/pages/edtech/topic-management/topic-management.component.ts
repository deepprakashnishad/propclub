import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SharedModule } from '../../../shared.module';
import { MaterialModules } from './../../../../material.module';
import { SubjectModel, SubjectService } from './../subject-manager/subject.service';
import { Topic, TopicService } from './topic.service';
import { NotifierService } from '../../../services/notifier.service';

@Component({
  selector: 'app-topic',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './topic-management.component.html',
  styleUrl: './topic-management.component.scss'
})
export class TopicManagementComponent implements OnInit {
  subjectId!: string;
  subject: SubjectModel;
  topics: Topic[] = [];

  selectedTopic: Topic = new Topic();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private topicService: TopicService,
    private subjectService: SubjectService,
    private notifier: NotifierService
  ) {}

  ngOnInit(): void {
    this.subjectId = this.route.snapshot.paramMap.get('subjectId')!;
    this.loadSubject();
    this.loadTopics();
  }

  loadSubject() {
    this.subjectService.get(this.subjectId).subscribe(res => this.subject = res);
  }

  loadTopics() {
    this.topicService.getAll(this.subjectId).subscribe(res => this.topics = res);
  }

  resetForm() {
    this.selectedTopic = new Topic();
  }

  saveTopic() {

    if (this.selectedTopic?.id){
      this.topicService
        .update(this.selectedTopic!.id!, this.selectedTopic)
        .subscribe((response) => {
          this.loadTopics();
          this.selectedTopic = response['topic'];
          if(response['success']){
            this.notifier.success(`Topic ${this.selectedTopic['name']} has been created successfully`);  
            this.resetForm();
          }else{
            this.notifier.error(`Topic ${this.selectedTopic['name']} could not be created`);  
          }          
        });
    } else {
      this.topicService.create(this.subjectId, this.selectedTopic).subscribe((response) => {
        this.loadTopics();
        if(response['success']){
          this.notifier.success(`Topic ${this.selectedTopic['name']} has been updated successfully`);  
          this.resetForm();
        }else{
          this.notifier.error(`Topic ${this.selectedTopic['name']} could not be updated`);  
        }
      });
    }
  }

  deleteSubject() {
    if (!this.selectedTopic) return;
    this.topicService.delete(this.selectedTopic!.id!).subscribe(() => {
      this.loadTopics();
      this.resetForm();
    });
  }

  assetsUploaded(event: any) {
    const current = this.selectedTopic; // Get current value of the signal
    if (!current) return;

    const updatedTopic: SubjectModel = {
      ...current,
      assets: event
    };

    // Update the signal
    this.selectedTopic = updatedTopic;

    // Persist changes
    this.topicService.update(this.selectedTopic.id!, this.selectedTopic).subscribe(response => {
      console.log(response);
      if (response.success) {
        this.notifier.success("Topic updated updated successfully");
      } else {
        this.notifier.error("Topic updated could not be updated");
      }
    });
  }

  navigateTo(topicId, event){
    this.router.navigate([`subjects/${this.subjectId}/topics/${topicId}/topicLevels`])
  }

  deleteTopic(topicId){

  }

  generateTopics(){
    this.topicService.generateTopics(this.subjectId).subscribe(result=>{
      console.log(result);
    });
  }
}
