import { Component, OnInit } from '@angular/core';
import { MaterialModules } from './../../../../material.module';
import { NgFor, CommonModule } from '@angular/common';
import { SubjectService } from './../subject-manager/subject.service';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import {Router} from '@angular/router';
import { AssetModalService } from './../content/asset-modal/asset-modal.service';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [MaterialModules, CommonModule],
  templateUrl: './landing.component.html',
  styleUrls: ['./landing.component.scss'],
})
export class LandingComponent implements OnInit{

  gridColumns = 4;

  public subjects: Array<any> = [];
  
  constructor(
    private router: Router,
    private subjectService: SubjectService,
    private breakpointObserver: BreakpointObserver,
    private assetModalService: AssetModalService
  ){}

  ngOnInit(){
    this.getAllSubjects();
    this.breakpointObserver.observe([
      Breakpoints.XSmall,
      Breakpoints.Small,
      Breakpoints.Medium,
      Breakpoints.Large,
      Breakpoints.XLarge
    ]).subscribe(result => {
      if (result.breakpoints[Breakpoints.XSmall]) {
        this.gridColumns = 1;
      } else if (result.breakpoints[Breakpoints.Small]) {
        this.gridColumns = 2;
      } else if (result.breakpoints[Breakpoints.Medium]) {
        this.gridColumns = 3;
      } else {
        this.gridColumns = 4;
      }
    });
  }

  getAllSubjects(){
    this.subjectService.getAll().subscribe(subjects=>{
      this.subjects = subjects;
      console.log(this.subjects);
    });
  }

  navigateTo(subjectId: string, event: Event) {
    event.preventDefault();
    this.router.navigate([`edtech/subjects/${subjectId}/topic-list-viewer`]);
  }

  showAssets(assets: any, event: Event) {
    event.preventDefault();
    const allAssets = [
      ...(assets?.imgs || []),
      ...(assets?.pdfs || []),
      ...(assets?.vids || [])
    ];
    
    this.assetModalService.open(allAssets);
  }
}
