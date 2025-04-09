import { Component, OnInit, Inject, inject, PLATFORM_ID } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { isPlatformServer } from '@angular/common';

import { Property } from '../property'; // adjust path if needed
import { MaterialModules } from './../../../../material.module';
import { SharedModule } from '../../../shared.module';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthenticationService } from '../../../services/auth-services/authentication.service';
import { NotifierService } from '../../../services/notifier.service';
import { PropertyService } from '../property.service';
import {LeadsComponent} from './../../../components/leads/leads.component';
import {ShareComponent} from './../../../components/share/share.component';
import { CarouselModule } from 'ngx-owl-carousel-o';
import { MatDialog } from '@angular/material/dialog';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { environment } from './../../../../environments/environment';

@Component({
	standalone: true,
	imports: [MaterialModules, SharedModule, CarouselModule],
  	selector: 'app-property-viewer',
  	templateUrl: './property-viewer.component.html',
  	styleUrls: ['./property-viewer.component.scss']
})
export class PropertyViewerComponent implements OnInit{

	customOptions = {
	    loop: true,
	    autoplay: true,
	    autoplayTimeout: 3000,
	    dots: true,
	    nav: false,
	    responsive: {
	      0: { items: 1 },
	      600: { items: 1 },
	      1000: { items: 1 }
	    }
	};

	property: Property = new Property();
	referrerId: string;
	referrerMobile: string;

  constructor(
  	private propertyService: PropertyService,
    private notifier: NotifierService,
    private authService:  AuthenticationService,
    private route: ActivatedRoute,
    public dialog: MatDialog,
    private _bottomSheet: MatBottomSheet,
    private router: Router,
    private meta: Meta,
	  private titleService: Title,
	  @Inject(PLATFORM_ID) private platformId: Object
  ){}

  ngOnInit(){
  	if (isPlatformServer(this.platformId)) {
	    this.titleService.setTitle('Property for Sale in Naini - ₹50 Lakhs');
	    this.meta.updateTag({ name: 'description', content: '500 Sqft property in Naini with clear title and full documentation. Price: ₹50 Lakhs only.' });
	    this.meta.updateTag({ property: 'og:title', content: 'Hot Property Deal in Naini!' });
	    this.meta.updateTag({ property: 'og:description', content: 'Don’t miss this! 500 Sqft land at ₹50 Lakhs in Naini, Allahabad.' });
	    this.meta.updateTag({ property: 'og:image', content: 'https://yourdomain.com/assets/property-images/naini-plot.jpg' });
	    this.meta.updateTag({ property: 'og:url', content: 'https://yourdomain.com/property-viewer/67eb36b22d18ca172e6b2b3e' });
	}
    this.route.paramMap.subscribe((params) => {
      const propertyId = params.get('id'); // Get ID from route
      if(propertyId){
        this.propertyService.getPropertyById(propertyId).subscribe(result => {
          this.property = result;
        });
      }else{
        this.notifier.error("Property not found");
      }
    });

    this.referrerId = this.authService.getTokenOrOtherStoredData();
    this.referrerMobile = this.authService.getTokenOrOtherStoredData("m");
  }  

  	onRequestCallback(link: string="#", category: string="#"){
	  	if(link==="#"){
            var dialogRef = this.dialog.open(LeadsComponent, {
                data: {
                    "pid": this.property.id,
                    "id_type": "realestate",
                }
            });
            dialogRef.afterClosed().subscribe(result=>{
                console.log(result);
            });
            return;
        }
        this.router.navigate([]).then(result => {  window.open(link, '_blank'); });
    }

  	onShare(){
	    var mTxt = this.prepareWhatsappText();
	    var mLink = `https://google.com`;
	    this._bottomSheet.open(ShareComponent, {
	    	data: {
		    	"whatsappContent": this.prepareWhatsappText(), 
		    	"smsContent": `Property at good prices. Contact - ${this.referrerMobile || environment.defaultContact}`,
		    	"emailBody": this.prepareWhatsappText(),
		    	"emailSubject": `Property at good prices. Contact - ${this.referrerMobile || environment.defaultContact}`,
		    	"twitterContent": this.prepareWhatsappText(),
		    	"twitterHashTags": this.prepareWhatsappText(),
		    	"instagramContent": this.prepareWhatsappText()
		    }
		});
  	}

  	prepareSocialMediaText(){
  		return this.prepareWhatsappText();
  	}

  	prepareWhatsappText(){
  		var template = `🏠 Hot Property Deal! 🏠

						📍 Location: ${this.property.area}, ${this.property.city}
						📐 Size: ${this.property.pArea}(Sq. Ft.)
						💰 Price: ₹ ${this.property.sp}} only!

						{{highlights}}
						{{ameneties}}

						📜 Clear Title | 🧾 Documents Ready

						📲 Interested? Call or WhatsApp: ${this.referrerMobile}
						🌐 Visit: ${environment.appUrl}/property-viewer/${this.property.id}?referrer=${this.referrerId}

						🎯 Limited units available. Book now & earn appreciation!

						#RealEstate #PropertySale #Investment #LandForSale
					`;

		template = template.replace("{{highlights}}", this.getAmenetiesText(this.property));
		template = template.replace("{{ameneties}}", this.getNearbyText(this.property));
		console.log(template);
		return template;
  	}

  	getAmenetiesText(property){
  		if(property.ameneties && property.ameneties.length > 0){
  			var amenetiesText = "✅ Highlights: ";
  			for (var i = property.ameneties.length - 1; i >= 0; i--) {
  				amenetiesText += `${property.ameneties[i].tagname},`;
  			}
  			amenetiesText = amenetiesText.slice(0, amenetiesText.length-1);
  			return amenetiesText;
  		}else{
  			return "";
  		}
  	}

  	getNearbyText(property){
  		if(property.nearby && property.nearby.length > 0){
  			var nearbyText = "✅ Highlights:";
  			for (var i = property.nearby.length - 1; i >= 0; i--) {
  				nearbyText += `\n${property.nearby[i]}`;
  			}
  			return nearbyText;
  		}else{
  			return "";
  		}
  	}
}