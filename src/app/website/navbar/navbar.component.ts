import { MaterialModules } from './../../../material.module';
import { SharedModule } from './../../shared.module';
import { MatSidenav } from '@angular/material/sidenav';
import { AfterViewInit, Component, HostListener, Inject, NgZone, OnInit, Renderer2, ViewChild } from '@angular/core';
import {Router, RoutesRecognized} from '@angular/router';
import {AuthenticationService} from '../../services/auth-services/authentication.service';
import { Title } from '@angular/platform-browser';
import { trigger, state, style, transition, animate } from '@angular/animations';
import { environment } from '../../../environments/environment';
import { StorageService } from '../../services/storage.service';
// import { PwaService } from './../pwa.service';
import { GeneralService } from './../../services/general.service';
import {TranslateService} from '@ngx-translate/core';
// import { ProgressSpinnerComponent } from './../../components/progress-spinner/progress-spinner.component';

@Component({
  selector: 'app-navbar',
  imports: [MaterialModules, SharedModule/*, ProgressSpinnerComponent*/],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss',
  animations: [
		trigger('openClose', [
			state('open', style({
				width: '100%',
				padding: "5%",
        opacity: 1,
        display: "block"
			})),
			state('closed', style({
				width: '0px',
				padding: "0%",
        opacity: 0.4,
        display: "none"
			})),
			transition('open => closed', [
				animate('200ms')
			]),
			transition('closed => open', [
				animate('200ms')
			]),
		]),

		trigger('toggleMenu', [
			transition(':enter', [
        style({transform: 'translateX(100%)', opacity: 0}),
        animate('500ms', style({transform: 'translateX(0)', opacity: 1}))
      ]),
      transition(':leave', [
        style({transform: 'translateX(0)', opacity: 1}),
        animate('500ms', style({transform: 'translateX(100%)', opacity: 0}))
      ])
		])
	]
})
export class NavbarComponent {
	@ViewChild('sidenav') sidenav!: MatSidenav;

	toggleSidenav() {
	    this.sidenav.toggle();
	}

	closeSidenav() {
	    this.sidenav.close();
	}

	isLoggedIn: boolean  = false;
	isSidebarOpen: boolean = false;
	name: String;
	mTranslate: TranslateService;
	@ViewChild("navToolbar") navToolbar;
	isLeftBarOpen: boolean = false;

	private readonly SHRINK_TOP_SCROLL_POSITION = 5;
	shrinkToolbar = false;
	elementPosition: any;
	// pwa: PwaService;

	selectedLanguage: any;

	langs = environment.langs;

	displayReportMenu: boolean = false;
	displayServicesMenu: boolean = false;

	constructor(
	private authenticationService: AuthenticationService,
	private router: Router,
	// private pwaService: PwaService,
	private storageService: StorageService,
	private generalService: GeneralService,
	private translate: TranslateService,
	private titleService: Title,
	private renderer: Renderer2,
	private ngZone: NgZone,
  ) {
  	// this.pwa = this.pwaService;
  	this.mTranslate = translate;
  	var langCodes = [];
  	for(var i=0;i<this.langs.length;i++){
  		langCodes.push(this.langs[i].mValue);
  	}
  	translate.addLangs(langCodes);

  	var selectedLang = this.authenticationService.getTokenOrOtherStoredData("selectedLang");
  	if(selectedLang){
  		this.selectedLanguage = JSON.parse(selectedLang).mValue;
  		// translate.setDefaultLang(this.selectedLanguage);	
  	}else{
  		var defaultLanguage = this.langs.find(ele => ele.mValue===environment.defaultLang);
  		this.selectedLanguage = defaultLanguage.mValue;
  	}
  	translate.setDefaultLang(this.selectedLanguage);
  	this.generalService.updateLanguage(this.selectedLanguage);
  	// const browserLang = translate.getBrowserLang();
  	// translate.use(browserLang.match(/en|hi/) ? browserLang:'en');
  }

  ngAfterViewInit() {
  }

	ngOnInit() {
		this.router.events.subscribe((data) => {
	        if (data instanceof RoutesRecognized) {
	          var title = data.state.root.firstChild.data['title'];
	          this.titleService.setTitle(title);
	        }
	    });

		this.authenticationService.isLoggedIn.subscribe(value => {
	      this.isLoggedIn = value;
	      if(value){
	      	this.name = this.authenticationService.getTokenOrOtherStoredData("name");
	      }
    });

    this.renderer.listen('window', 'click', (e: Event)=>{});	
	}

	@HostListener('document:scroll', []) scrollHandler(){
    }

	@HostListener('window:scroll', []) windowScrollHandler(){
    }

	toggleLoginStatus(isLoggedIn){
		this.isLeftBarOpen = false;
		if(isLoggedIn){
			this.isLoggedIn = false;
    		this.authenticationService.logout();
		}else{
			this.router.navigate(['/login']);
		}
	}

  toggleSidebar() {
    if (this.isLeftBarOpen) {
      this.toggleLeftDrawer();
    }
    this.isSidebarOpen = !this.isSidebarOpen;
    
	}

	openCategoryDrawer(){
		console.log("openCategoryDrawer function can be removed")	
  }

  toggleLeftDrawer() {
    if (this.isSidebarOpen) {
      this.toggleSidebar();
    }
    this.isLeftBarOpen = !this.isLeftBarOpen;
  }

  categorySelected(category) {
    this.toggleLeftDrawer();
  }

  navigateTo(url) {
  	this.isLeftBarOpen = false;
    this.router.navigate([url]);
  }

  @HostListener('window:scroll', [])
  onWindowScroll() {
    this.shrinkToolbar = window.scrollY > 50; // Adjust scroll threshold as needed
  }

  /*installPwa(): void {
  	this.isLeftBarOpen = false;
    this.pwaService.promptEvent.prompt();
  }

  updateLanguage(e){
  	var lang = e.value;
  	this.generalService.updateLanguage(lang);
  	var mLang = this.langs.find(ele=>ele.mValue===lang);
  	this.authenticationService.storeValue("selectedLang", JSON.stringify(mLang), "LOCAL_STORAGE");
  	this.mTranslate.use(lang)
  }*/
}
