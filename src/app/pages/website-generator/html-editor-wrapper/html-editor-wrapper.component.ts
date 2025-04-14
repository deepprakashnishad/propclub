import { Component, OnInit } from '@angular/core';
import { HtmlEditorPreviewComponent } from './../../../components/html-editor-preview/html-editor-preview.component'; // adjust path as needed
import { AuthenticationService } from './../../../services/auth-services/authentication.service';
import { NotifierService } from './../../../services/notifier.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-html-editor-wrapper',
  standalone: true,
  imports: [HtmlEditorPreviewComponent],
  template: `
    <app-html-editor-preview
      [html]="html"
      (htmlChange)="onHtmlUpdated($event)"
    ></app-html-editor-preview>
  `
})
export class HtmlEditorWrapperComponent implements OnInit {
  html: string = `<div class="text-red-500 text-xl font-bold">Edit this HTML</div>`;
  selectedPageId;
  selectedPage; 
  selectedSite; 

  constructor(
    private authService: AuthenticationService,
    private notifier: NotifierService,
    private route: ActivatedRoute
  ){}

  ngOnInit(){
    this.selectedPageId = this.authService.getTokenOrOtherStoredData("selectedPageId");
    this.selectedPage = this.authService.getTokenOrOtherStoredData(this.selectedPageId, "json");
    this.selectedSite = this.authService.getTokenOrOtherStoredData("selected-site", "json");

    if(this.selectedPage){
      this.html = this.selectedPage.html;
    }

    console.log(this.html)
  }

  onHtmlUpdated(updatedHtml: string) {
    this.html = updatedHtml;
    console.log('Updated HTML from wrapper:', updatedHtml);
  }
}
