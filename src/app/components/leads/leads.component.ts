import { Component, OnInit, Inject, inject } from '@angular/core';
import { MaterialModules } from './../../../material.module';
import { SharedModule } from '../../shared.module';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { switchMap } from 'rxjs/internal/operators/switchMap';
import { PersonService } from './../../services/person.service';
import { GeneralService } from './../../services/general.service';
import { AddressService } from './../../services/address.service';
import { AuthenticationService } from '../../services/auth-services/authentication.service';
import { NotifierService } from './../../services/notifier.service';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import {PersonExactMatchComponent} from './../person/person-exact-match/person-exact-match.component';

@Component({
  selector: 'app-leads',
  imports: [SharedModule,  MaterialModules],
  standalone: true,
  templateUrl: './leads.component.html',
  styles: [".prod-card{max-width: 250px; cursor: pointer; margin: 12px;}"],
})
export class LeadsComponent implements OnInit {

    category: string;
    referrerId: string;
    name: string;
    mobile:string;
    pincode: string;
    city: string;
    state: string;
    area: string;
    availableAreas: Array<string> = [];
    details: any;
    isLoggedIn: boolean = false;
    private personService= inject(PersonService);

    constructor(
        private generalService: GeneralService,
        private addressService: AddressService,
        private authenticationService: AuthenticationService,
        private notifier: NotifierService,
        private dialogRef: MatDialogRef<LeadsComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any
    ) {

        this.authenticationService.isLoggedIn.subscribe(res=>{
            this.isLoggedIn = res;
            this.referrerId = sessionStorage.getItem("id");
        })

        if(data.category){
            this.category = data.category;
        }

        if(data.details){
            this.details = data.details;
        }
    }

    ngOnInit() {
      this.referrerId = this.authenticationService.getTokenOrOtherStoredData()
    }

    referrerSelected(event){
        this.referrerId = event.id;
    }

    save(){
        if(!this.name){
            this.notifier.notify("error", "Buyer name is required");
            return;
        }

        if(!this.mobile){
            this.notifier.notify("error", "Buyer mobile is required");
            return;
        }
        this.generalService.saveLead(
        {
            pid: this.data.productId,
            id_type: this.data.id_type,
            n: this.name, 
            m: this.mobile, 
            ref: this.referrerId
        }).subscribe(result=>{
            if(result.success){
                // this.notifier.notify("success", "Thank you for sharing contact. Lead successfully registered.")
                this.notifier.notify("success", "We will contact you shortly");
                this.dialogRef.close();
            }else{
                this.notifier.notify("error", "Failed to register. Please try again.");
            }
        });
    }

    getPincodeDetail() {
        if (!this.pincode.match("^[0-9]{6,6}$")) {
          this.notifier.notify("error", "Invalid pincode");
          return;
        }
        
        this.addressService.getPincodeDetail(this.pincode).subscribe(result=>{
            if(result[0]['Status']==='Success'){
                var postOffices = result[0]['PostOffice'];
                this.state = postOffices[0]['State'];
                this.city = postOffices[0]['District'];

                this.availableAreas = postOffices.map(ele=>ele.Name)
            }
        });
    }

    areaSelected(event){
        this.area = event;
    }
}