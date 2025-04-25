// Angular 19 Blogging Component with SSR Support

import { Component, Inject, OnInit } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Meta, Title } from '@angular/platform-browser';
import { HttpClient } from '@angular/common/http';
import { MaterialModules } from './../../../material.module';
import { SharedModule } from '../../shared.module';
import { NotifierService } from './../../services/notifier.service';
import { environment } from './../../../environments/environment';
import { copyToClipboard } from './../../utils/utilities';
import {ShareComponent} from './../../components/share/share.component';
import { MatBottomSheet } from '@angular/material/bottom-sheet';


@Component({
  selector: 'app-ai-blog-generator',
  standalone: true,
  imports: [MaterialModules, SharedModule],  
  templateUrl: './ai-blog-generator.component.html',
  styleUrls: ['./ai-blog-generator.component.scss']
})
export class AiBlogGeneratorComponent implements OnInit {
  themes = ['light', 'dark'];
  selectedTheme = 'light';
  // apiUrl = 'http://localhost:1337/user/theme';
  // postsApiUrl = `${environment.baseurl}/posts`; // Adjust based on backend
  blogPosts: any[] = []; // Store blog posts

  languages = [
    'English',
    'Hindi',
    'Bengali',
    'French',
    'German',
    'Kannada',
    'Marathi',
    'Tamil',
  ]

  selectedLanguage = "English";

  niches = ['Technology', 'Health & Wellness', 'Finance', 'Lifestyle', 'Business', 'Education', 'Entertainment', 'Gaming', 'Pets', 'Home Decor', 'Spirituality'];
  selectedNiche = 'Technology';

  tones = ['Professional / Formal', 'Conversational / Friendly', 'Witty / Funny', 'Inspirational / Motivational', 'Sarcastic / Edgy', 'Neutral / Informative'];
  selectedTone = 'Conversational / Friendly';

  writingStyles = ['Listicles', 'How-to Guides', 'Case Studies', 'News or Trend Commentary', 'Opinion / Editorial', 'Storytelling or Narrative', 'Reviews / Comparisons'];
  selectedWritingStyle = 'News or Trend Commentary';

  goals = ['Educational', 'Promotional / Affiliate', 'Awareness / Informative', 'Engagement / Viral', 'Thought Leadership'];
  selectedGoal = 'Engagement / Viral';

  niche: string;
  tone: string;
  writingStyle: string;
  goal: string;
  theme: string;
  description: string;

  isLoading: boolean;

  constructor(
    @Inject(DOCUMENT) private document: Document,
    private meta: Meta,
    private title: Title,
    private notifier: NotifierService,
    private _bottomSheet: MatBottomSheet,
    private http: HttpClient
  ) {}

  ngOnInit() {
    // this.fetchUserTheme();
    this.fetchBlogPosts();
    this.setSEO();
  }

  /*fetchUserTheme() {
    this.http.get<{ theme: string }>(this.apiUrl).subscribe(
      (response) => {
        if (response.theme) {
          this.selectedTheme = response.theme;
          this.applyTheme(this.selectedTheme);
        }
      },
      (error) => console.error('Error fetching theme:', error)
    );
  }*/

  applySelection(event: string, type: string){
    if(type==="goal"){
      this.selectedGoal = event;
    }else if(type==="tone"){
      this.selectedTone = event;
    }else if(type==="writing"){
      this.selectedWritingStyle = event;
    }else if(type==="niche"){
      this.selectedNiche = event;
    }
  }

  /*saveUserTheme(theme: string) {
    this.http.post(this.apiUrl, { theme }).subscribe(
      () => console.log('Theme saved successfully'),
      (error) => console.error('Error saving theme:', error)
    );
  }*/

  setSEO() {
    this.title.setTitle('AI-Powered Blogging Platform');
    this.meta.addTags([
      { name: 'description', content: 'Generate daily blog posts using AI with SEO optimization.' },
      { name: 'keywords', content: 'AI blog, SEO blogging, automated content, AdSense-ready' }
    ]);
  }

  fetchBlogPosts() {
    this.http.get<any[]>(`${environment.baseurl}/posts`).subscribe(
      (response) => {
        this.blogPosts = response;
      },
      (error) => console.error('Error fetching blog posts:', error)
    );
  }

  deletePost(postId: string) {
    if (confirm('Are you sure you want to delete this post?')) {
      this.http.delete(`${environment.baseurl}/posts/${postId}`).subscribe(
        () => {
          this.blogPosts = this.blogPosts.filter(post => post.id !== postId);
          console.log('Post deleted successfully');
        },
        error => console.error('Error deleting post:', error)
      );
    }
  }

  editPost(post: any) {
    // Simple prompt for now, later you can add a modal for better UX
    const updatedTitle = prompt('Edit Title:', post.title);
    const updatedContent = prompt('Edit Content:', post.content);
    
    if (updatedTitle !== null && updatedContent !== null) {
      this.http.put(`${environment.baseurl}/posts/${post.id}`, { title: updatedTitle, content: updatedContent }).subscribe(
        updatedPost => {
          post.title = updatedTitle;
          post.content = updatedContent;
          console.log('Post updated successfully');
        },
        error => console.error('Error updating post:', error)
      );
    }
  }

  addNewPost() {
    const topic = prompt('Enter a topic for AI to generate a post:');

    if (topic) {
      const newPost = { 
        language: this.selectedLanguage,
        topic: topic, 
        goal: this.selectedGoal,
        niche: this.selectedNiche,
        writingStyle: this.selectedWritingStyle,
        tone: this.selectedTone 
      };
      this.http.post(`${environment.baseurl}/posts/generate`, newPost).subscribe(
        (response: any) => {
          if (response && response.title && response.content) {
            this.blogPosts.unshift(response); // Add AI-generated post to the list
            this.notifier.success("Blog has been generated successfully");
            console.log('AI-generated post added successfully');
          } else {
            console.error('Invalid AI response:', response);
          }
        },
        (error) => console.error('Error generating post:', error)
      );
    }
  }

  generatePost() {
    const data = {
      language: this.selectedLanguage, 
      goal: this.selectedGoal,
      niche: this.selectedNiche,
      writingStyle: this.selectedWritingStyle,
      tone: this.selectedTone,
      description: this.description
    };
    this.isLoading = true;
    this.http.post(`${environment.baseurl}/posts/auto-generate`, data).subscribe(
      (response: any) => {
        if (response.success) {
          this.blogPosts.unshift(response.data); // Add AI-generated post to the list
          this.notifier.success("Blog has been generated successfully");
          console.log('AI-generated post added successfully');
        } else {
          this.notifier.error("Failed to generate blog");
          console.error('Invalid AI response:', response);
        }
        this.isLoading = false;
      },
      (error) => {
        console.error('Error generating post:', error)
        this.isLoading = false;
      }
    );
  }

  copyLink(post: any){
    try{
      if(post.slug && post.handle){
        copyToClipboard(`${environment.baseurl}/blog/${post.handle}/${post.slug}`);
        this.notifier.success("Link copied successfully");
        return;
      }  
    }catch(e){
      this.notifier.error("Failed to copy");
    }
    
  }

  viewPost(post: any) {
    if(post.slug && post.handle){
      window.open(`${environment.baseurl}/blog/${post.handle}/${post.slug}`)
      return;
    }
    const newTab = window.open('', '_blank');
    if (newTab) {
      // newTab.document.write(post.content);
      newTab.document.write(`
        <html>
          <head>
            <title>${post.title}</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; max-width: 800px; margin: auto; }
              img { max-width: 100%; height: auto; }
              iframe { width: 100%; }
            </style>
          </head>
          <body>
            ${post.content} <!-- This will render HTML properly -->
          </body>
        </html>
      `);
      newTab.document.close();
    } else {
      alert('Please allow pop-ups to view the full post.');
    }
  }

  sharePost(post: any){
    var mTxt = this.prepareWhatsappText(post);
      this._bottomSheet.open(ShareComponent, {
        hasBackdrop: true,
        backdropClass: 'transparent-backdrop',
        data: {
          "whatsappContent": this.prepareWhatsappText(post), 
          "smsContent": this.prepareWhatsappText(post),
          "emailBody": this.prepareWhatsappText(post),
          "emailSubject": this.prepareWhatsappText(post),
          "twitterContent": this.prepareWhatsappText(post),
          "twitterHashTags": this.prepareWhatsappText(post),
          "instagramContent": this.prepareWhatsappText(post)
        }
    });
  }

  prepareWhatsappText(post){
    return `My new blog on *"${post.title}"*. has been published. Read it here. ${environment.baseurl}/blog/${post.handle}/${post.slug}`;
  }
}
