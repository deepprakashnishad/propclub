import {Component, Input, OnInit, Inject} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  MatBottomSheet,
  MatBottomSheetModule,
  MatBottomSheetRef,
  MAT_BOTTOM_SHEET_DATA
} from '@angular/material/bottom-sheet';
import { MaterialModules } from './../../../material.module';
import { SafeUrlPipe} from './../../pipes/safe-url.pipe';
import {MatListModule} from '@angular/material/list';
import {MatButtonModule} from '@angular/material/button';

@Component({
  selector: 'share',
  standalone: true,
  imports: [MaterialModules, SafeUrlPipe, CommonModule],
  templateUrl: 'share.component.html'
})
export class ShareComponent {

  @Input() whatsappContent: string = "";
  @Input() smsContent: string = "";
  @Input() emailBody: string = "";
  @Input() emailSubject: string = "";
  @Input() twitterContent: string = "";
  @Input() twitterHashTags: string = "";
  @Input() instagramContent: string = ""

  whatsAppUrl: string = "whatsapp://send?text={whatsappContent}";
  smsUrl: string = "sms://body={smsContent}";
  emailUrl: string = "mailto:?subject={emailSubject}&body={emailBody}";
  twitterUrl: string = "https://twitter.com/intent/tweet?text={twitterContent}&hashtags={twitterHashTags}";
  instagramUrl: string = "https://www.instagram.com/?url={instagramContent}";

  dialogData: any;

  constructor(
    private _bottomSheetRef: MatBottomSheetRef<ShareComponent>,
    @Inject(MAT_BOTTOM_SHEET_DATA) public data: any
  ) {
    this.dialogData = data;
  }

  ngOnInit(){
    const {whatsappContent, smsContent, emailBody, emailSubject, twitterContent, twitterHashTags, instagramContent} = this.data;
    this.whatsAppUrl = this.whatsAppUrl.replace("{whatsappContent}", encodeURIComponent(whatsappContent));
    this.smsUrl = this.smsUrl.replace("{smsContent}", encodeURIComponent(smsContent));
    this.emailUrl = this.emailUrl.replace("{emailSubject}", encodeURIComponent(emailSubject)).replace("{emailBody}", encodeURIComponent(emailBody));
    this.twitterUrl = this.twitterUrl.replace("{twitterHashTags}", encodeURIComponent(twitterHashTags)).replace("{twitterContent}", encodeURIComponent(twitterContent));
    this.instagramUrl = this.instagramUrl.replace("{instagramContent}", encodeURIComponent(instagramContent));
  }

  openLink(event: MouseEvent): void {
    this._bottomSheetRef.dismiss();
    event.preventDefault();
  }
}