import { Component, OnInit, AfterViewInit, inject, ViewChild, ElementRef, Renderer2 } from '@angular/core'; 
import { CommonModule } from '@angular/common'; 
import { MaterialModules } from '../../../../material.module';
import Handlebars from 'handlebars';
import { ActivatedRoute } from '@angular/router';
import { AuthenticationService } from './../../../services/auth-services/authentication.service';
import { NotifierService } from './../../../services/notifier.service';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { WebsiteGeneratorService } from './../website-generator.service';
import { WebsiteTemplate } from './../website-template';
/*const rawTemplate: string = `
  <!DOCTYPE html>\n
  <html lang=\"en\">\n
  <head>\n  <meta charset=\"UTF-8\" />\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\"/>\n  <title>Deep Prakash Nishad - An expert solution technical architect.</title>\n  <link href=\"https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css\" rel=\"stylesheet\">\n</head>\n
  <body class=\"bg-white text-gray-900 font-sans\">\n\n  
  <img src="{{heroImage}}" alt="Hero" data-var="heroImage" />
  <!-- Hero Section -->\n  
  <video controls src="{{promoVideo}}" data-var="promoVideo"></video>
  <section class=\"bg-gradient-to-r from-indigo-600 to-purple-700 text-white text-center py-20 px-6\">\n    <h1 class=\"text-5xl font-extrabold mb-4\">Unlocking Your Potential with Deep Prakash Nishad</h1>\n    <p class=\"text-xl max-w-2xl mx-auto\">Crafting Innovative Solutions for Your Success</p>\n  </section>\n\n  <!-- About Section -->\n  <section class=\"py-16 px-6 max-w-5xl mx-auto text-center\">\n    <h2 class=\"text-3xl font-bold mb-4\">About Us</h2>\n    <p class=\"text-gray-700 text-lg leading-7\">Deep Prakash Nishad is a seasoned technical architect known for delivering cutting-edge solutions that drive business growth. With a passion for problem-solving and a commitment to excellence, Deep Prakash Nishad is your go-to expert for all your technical needs.</p>\n  </section>\n\n  <!-- Services Section -->\n  <section class=\"bg-gray-100 py-16 px-6 max-w-6xl mx-auto\">\n    <h2 class=\"text-3xl font-bold text-center mb-10\">Our Services</h2>\n    <div class=\"grid md:grid-cols-3 gap-8\">\n        <div class=\"bg-white p-6 rounded-lg shadow text-center\">\n          <h3 class=\"text-xl font-semibold\">Custom Software Development</h3>\n        </div>\n        <div class=\"bg-white p-6 rounded-lg shadow text-center\">\n          <h3 class=\"text-xl font-semibold\">Technical Architecture Consulting</h3>\n        </div>\n        <div class=\"bg-white p-6 rounded-lg shadow text-center\">\n          <h3 class=\"text-xl font-semibold\">System Integration Solutions</h3>\n        </div>\n    </div>\n  </section>\n\n  <!-- Call to Action -->\n  <section class=\"bg-indigo-700 text-white text-center py-20 px-6\">\n    <h2 class=\"text-3xl font-bold mb-4\">Let&#x27;s Elevate Your Projects Together</h2>\n    <p class=\"mb-6 text-lg\">Reach out to Deep Prakash Nishad today to discuss how we can collaborate on your next venture.</p>\n    <a href=\"#contact\" class=\"bg-white text-indigo-700 px-6 py-3 rounded-full font-semibold hover:bg-gray-100 transition\">\n      Get in Touch\n    </a>\n  </section>\n\n  <!-- Testimonials -->\n  <section class=\"py-16 px-6 max-w-6xl mx-auto\">\n    <h2 class=\"text-3xl font-bold text-center mb-10\">What Our Clients Say</h2>\n    <div class=\"grid md:grid-cols-2 gap-6\">\n        <div class=\"bg-white shadow-md rounded-lg p-6\">\n          <p class=\"italic text-gray-600\">\"\"</p>\n          <p class=\"text-sm mt-2 text-right text-gray-500\">- </p>\n        </div>\n        <div class=\"bg-white shadow-md rounded-lg p-6\">\n          <p class=\"italic text-gray-600\">\"\"</p>\n          <p class=\"text-sm mt-2 text-right text-gray-500\">- </p>\n        </div>\n    </div>\n  </section>\n\n  <!-- Footer -->\n  <footer class=\"py-6 px-6 text-center text-sm text-gray-500 bg-gray-100\">\n    © 2023 Deep Prakash Nishad. All rights reserved.\n  </footer>\n\n</body>\n</html>\n`;
const data: any = {
	    "businessName": "Deep Prakash Nishad",
	    "tagline": "An expert solution technical architect.",
	    "heroTitle": "Unlocking Your Potential with Deep Prakash Nishad",
	    "heroSubtitle": "Crafting Innovative Solutions for Your Success",
	    "aboutText": "Deep Prakash Nishad is a seasoned technical architect known for delivering cutting-edge solutions that drive business growth. With a passion for problem-solving and a commitment to excellence, Deep Prakash Nishad is your go-to expert for all your technical needs.",
	    "ctaTitle": "Let's Elevate Your Projects Together",
	    "ctaSubtitle": "Reach out to Deep Prakash Nishad today to discuss how we can collaborate on your next venture.",
	    "ctaButtonText": "Get in Touch",
	    "year": "2023",
      "heroImage": "https://storage.googleapis.com/storage.firstindianews.com/articleimage/images/articles/12-2024/173556422669.webp",
      "promoVideo": "http://media.w3.org/2010/05/sintel/trailer.mp4",
	    "services": [
	      "Custom Software Development",
	      "Technical Architecture Consulting",
	      "System Integration Solutions"
	    ],
	    "testimonials": [
	      "Working with Deep Prakash Nishad was a game-changer for our project. His expertise and dedication made all the difference.",
	      "Deep Prakash Nishad truly understands the intricacies of technical architecture. I highly recommend his services."
	    ]
    };*/
@Component({ 
  selector: 'app-web-page-preview', 
  standalone: true, 
  imports: [CommonModule, MaterialModules, HtmlEditorPreviewComponent], 
  templateUrl: './web-page-preview.component.html', 
  styleUrls: [] 
}) 
export class WebPagePreviewComponent implements OnInit, AfterViewInit { 
  previewHtml: SafeHtml;
  sanitizer = inject(DomSanitizer);
  renderer = inject(Renderer2);
  editedValues: any = {};
  mediaUrlInputs: {[key: string]: string} = {};
  rawTemplate: any;
  data: any;
  templateId: string;
  contentId: string;
  websiteService: WebsiteGeneratorService = inject(WebsiteGeneratorService);
  notifier: NotifierService = inject(NotifierService);
  @ViewChild('previewContainer', { static: false }) previewContainer!: ElementRef;

  constructor(
    private route: ActivatedRoute,
    private authService: AuthenticationService
  ){}

  
  ngOnInit() {
    this.route.queryParams.subscribe((params) => {
      const templateId = params['templateId']; // Get Template ID from route
      const businessId = params['businessId']; // Get Template ID from route
      this.fetchFromLocal(templateId, businessId);
    });
  }

  ngAfterViewInit() {
    setTimeout(() => {
      const elements = this.previewContainer.nativeElement.querySelectorAll('[data-editable]');
      elements.forEach(el => el.setAttribute('contenteditable', 'true'));
    }, 0);
    this.setupEventListeners();
  }

  fetchFromLocal(templateId, businessId){
    this.rawTemplate = this.authService.getTokenOrOtherStoredData("selectedTemplate", "json");
    this.data = this.authService.getTokenOrOtherStoredData("siteContent", "json");
    this.initializeHtml();
    if(!this.rawTemplate){
      this.fetchTemplate(templateId);
    }

    if(!this.data){
      this.fetchData(templateId, businessId); 
    }
  }

  fetchData(templateId, businessId){
    this.websiteService.getGeneratedContent(businessId, templateId).subscribe(result => {
      if(result.success){
        this.data = result.siteData.content;
        this.authService.storeValue("siteContent", result.siteData.content, "LOCAL_STORAGE","json");
        this.initializeHtml();
      }else{
        this.notifier.error(result.msg);
      }
    });
  }

  fetchTemplate(templateId) {
    this.websiteService.getTemplate(templateId).subscribe(result => {
      if(result.success){
        this.rawTemplate = result.template;
        this.authService.storeValue("selectedTemplate", result.template, "LOCAL_STORAGE","json");
        this.initializeHtml();
      }else{
        this.notifier.error(result.msg);
      }
    });  
  }

  initializeHtml(){
    if(this.rawTemplate && this.data){
      const compiledTemplate = Handlebars.compile(this.rawTemplate.html);
      let htmlWithValues = compiledTemplate(this.data);
      let result = this.injectEditableAttributes(htmlWithValues, JSON.stringify(this.data));
      this.previewHtml = this.sanitizer.bypassSecurityTrustHtml(result);
    }
  }

  updateSite(){
    console.log(this.editedValues);
    console.log(this.mediaUrlInputs);
  }

  setupEventListeners() {
    setTimeout(() => {
      // Setup URL input listeners
      const urlInputs = this.previewContainer.nativeElement.querySelectorAll('.media-url-input');
      urlInputs.forEach((input: HTMLInputElement) => {
        this.renderer.listen(input, 'input', (event) => {
          const path = input.getAttribute('data-var') || '';
          const wrapper = input.closest('[data-editable-media]');
          const isVideo = wrapper?.querySelector('video') !== null;
          this.updateMediaUrl(event, path, isVideo ? 'video' : 'img');
        });
      });

      // Setup file upload listeners
      const fileInputs = this.previewContainer.nativeElement.querySelectorAll('.media-upload-input');
      fileInputs.forEach((input: HTMLInputElement) => {
        this.renderer.listen(input, 'change', (event) => {
          const path = input.getAttribute('data-var') || '';
          const isVideo = input.getAttribute('accept') === 'video/*';
          this.onMediaChange(event, isVideo ? 'video' : 'img');
        });
      });
    });
  }

  updateMediaInPreview(path: string, newSrc: string, type: 'img' | 'video') {
    const mediaElement = this.previewContainer.nativeElement.querySelector(`[data-var="${path}"]`);
    if (mediaElement) {
      this.renderer.setAttribute(mediaElement, 'src', newSrc);
      
      // Update the corresponding URL input field
      const urlInput = this.previewContainer.nativeElement.querySelector(`.media-url-input[data-var="${path}"]`);
      if (urlInput) {
        this.renderer.setProperty(urlInput, 'value', newSrc);
      }
      
      if (type === 'video') {
        (mediaElement as HTMLVideoElement).load();
      }
    }
  }

  updateMediaUrl(event: Event, path: string, type: 'img' | 'video') {
    const target = event.target as HTMLInputElement;
    const url = target.value.trim();
    
    if (url && this.isValidUrl(url)) {
      this.editedValues[path] = url;
      
      // Find and update the media element
      const mediaElement = this.previewContainer.nativeElement.querySelector(`[data-var="${path}"]`);
      if (mediaElement) {
        this.renderer.setAttribute(mediaElement, 'src', url);
        
        // Special handling for videos
        if (type === 'video') {
          (mediaElement as HTMLVideoElement).load();
        }
      }
    }
  }

  handleUrlChange(event: Event, path: string, type: 'img' | 'video') {
    const target = event.target as HTMLInputElement;
    const url = target.value.trim();
    
    if (url && this.isValidUrl(url)) {
      this.editedValues[path] = url;
      
      // Update the media element in the DOM
      const mediaElement = this.previewContainer.nativeElement.querySelector(`[data-var="${path}"]`);
      if (mediaElement) {
        this.renderer.setAttribute(mediaElement, 'src', url);
        
        // For videos, reload to apply changes
        if (type === 'video') {
          (mediaElement as HTMLVideoElement).load();
        }
      }
    }
  }

  onInputChange(event: Event) {
    const target = event.target as HTMLElement;
    const key = target.getAttribute('data-var');
    const value = target.innerText.trim();

    if (key) {
      this.editedValues[key] = value;
    }
  }

  onMediaChange(event: Event, type: 'img' | 'video') {
    const target = event.target as HTMLInputElement;
    const key = target.getAttribute('data-var');
    const files = target.files;

    if (key && files && files.length > 0) {
      const file = files[0];
      const reader = new FileReader();
      
      reader.onload = (e) => {
        this.editedValues[key] = e.target?.result as string;
        // Update the preview (you might want to implement this)
        this.updateMediaPreview(key, e.target?.result as string, type);
      };
      
      reader.readAsDataURL(file);
    }
  }

  onUrlChange(event: Event, path: string, type: 'img' | 'video') {
    const target = event.target as HTMLInputElement;
    const url = target.value.trim();
    
    if (url && this.isValidUrl(url)) {
      this.editedValues[path] = url;
      this.mediaUrlInputs[path] = url;
      
      // Update the preview immediately
      const mediaElement = this.previewContainer.nativeElement.querySelector(`[data-var="${path}"]`);
      if (mediaElement) {
        mediaElement.src = url;
        
        // For videos, reload to apply changes
        if (type === 'video') {
          mediaElement.load();
        }
      }
    }
  }

  isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  injectEditableAttributes(html: string, data: any, path = ''): string {
    let modifiedHtml = html;

    // First handle non-array, non-object values
    if (typeof data !== 'object' || data === null) {
      return this.makeContentEditable(modifiedHtml, String(data), path);
    }

    // Handle arrays
    if (Array.isArray(data)) {
      for (let i = 0; i < data.length; i++) {
        const item = data[i];
        const fullPath = `${path}[${i}]`;
        
        if (typeof item === 'object' && item !== null) {
          modifiedHtml = this.injectEditableAttributes(modifiedHtml, item, fullPath);
        } else {
          modifiedHtml = this.makeContentEditable(modifiedHtml, String(item), fullPath);
        }
      }
      return modifiedHtml;
    }

    // Handle objects
    for (const key in data) {
      if (data.hasOwnProperty(key)) {
        const value = data[key];
        const fullPath = path ? `${path}.${key}` : key;

        if (Array.isArray(value)) {
          modifiedHtml = this.injectEditableAttributes(modifiedHtml, value, fullPath);
        } else if (typeof value === 'object' && value !== null) {
          modifiedHtml = this.injectEditableAttributes(modifiedHtml, value, fullPath);
        } else {
          // Check if this is likely an image or video URL
          if (this.isMediaUrl(value, key)) {
            modifiedHtml = this.makeMediaEditable(modifiedHtml, value, fullPath, key);
          } else {
            modifiedHtml = this.makeContentEditable(modifiedHtml, String(value), fullPath);
          }
        }
      }
    }

    return modifiedHtml;
  }

  isMediaUrl(value: string, key: string): boolean {
    // Ensure value is a string
    if (typeof value !== 'string') return false;
    
    const url = value.toLowerCase();
    const mediaKeys = ['image', 'img', 'video', 'avatar', 'icon', 'gallery', 'heroImage', 'ctaVideo'];
    
    // Check if it's a URL
    const isUrl = url.startsWith('http') || url.startsWith('/') || url.startsWith('data:');
    
    // Check file extension
    const hasMediaExtension = /\.(jjpg|jpeg|png|gif|svg|mp4|webm|mov|avi)$/.test(url);
    
    // Check if key suggests it's media
    const keySuggestsMedia = mediaKeys.some(k => key.toLowerCase().includes(k));
    
    return isUrl && (hasMediaExtension || keySuggestsMedia);
  }

  makeContentEditable(html: string, value: string, path: string): string {
    if (!value.trim()) return html;
    
    const safeValue = this.escapeRegExp(value);
    const pattern = new RegExp(`(>\\s*)(${safeValue})(\\s*<)`, 'g');
    
    return html.replace(pattern, (match, p1, p2, p3) => {
      if (match.includes('contenteditable="true"')) return match;
      return `${p1}<span contenteditable="true" data-var="${path}">${p2}</span>${p3}`;
    });
  }

  makeMediaEditable(html: string, value: string, path: string, key: string): string {
    const isVideo = /\.(mp4|webm|mov|avi)$/i.test(value) || key.toLowerCase().includes('video');
    const tag = isVideo ? 'video' : 'img';
    const safeValue = this.escapeRegExp(value);
    
    const tagPattern = new RegExp(`<${tag}[^>]*src=["']${safeValue}["'][^>]*>`, 'gi');
    
    return html.replace(tagPattern, (match) => {
      if (match.includes('data-editable-media')) return match;
      
      const altMatch = match.match(/alt=["']([^"']*)["']/i);
      const alt = altMatch ? altMatch[1] : '';
      const altPath = `${path}_alt`;
      
      const posterMatch = isVideo ? match.match(/poster=["']([^"']*)["']/i) : null;
      const poster = posterMatch ? posterMatch[1] : '';
      const posterPath = `${path}_poster`;
      
      return `
        <div class="editable-media-wrapper" data-editable-media="${path}">
          ${isVideo ? 
            `<video controls ${match.replace(`src="${value}"`, `src="${value}" data-var="${path}"`)}></video>` : 
            match.replace(`src="${value}"`, `src="${value}" data-var="${path}"`)
          }
          <div class="media-controls">
            <div class="url-input-container">
              <label>${isVideo ? 'Video URL:' : 'Image URL:'}</label>
              <input type="text" 
                     value="${value}" 
                     data-var="${path}" 
                     class="media-url-input"
                     placeholder="Paste URL here">
            </div>
            
            <div class="upload-option">
              <span>or upload file:</span>
              <label class="media-upload-label">
                Choose File
                <input type="file" 
                       accept="${isVideo ? 'video/*' : 'image/*'}" 
                       data-var="${path}" 
                       class="media-upload-input">
              </label>
            </div>
            
            ${alt ? `
              <div class="alt-text-control">
                <span>Alt Text:</span>
                <span contenteditable="true" data-var="${altPath}" class="editable-alt-text">${alt}</span>
              </div>
            ` : ''}
            
            ${isVideo && poster ? `
              <div class="poster-control">
                <span>Poster Image URL:</span>
                <input type="text" 
                       value="${poster}" 
                       data-var="${posterPath}" 
                       class="poster-url-input"
                       placeholder="Paste poster URL here">
              </div>
            ` : ''}
          </div>
        </div>
      `;
    });
  }

  updateMediaPreview(path: string, newSrc: string, type: 'img' | 'video') {
    // This would update the media element in the preview
    // Implementation depends on how you're managing the preview
    console.log(`Updating ${path} with new ${type} source:`, newSrc);
  }

  escapeRegExp(str: string) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
}