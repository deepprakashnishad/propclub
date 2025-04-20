import { Component, inject, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormsModule } from '@angular/forms';
import { AutocompleteWithAddComponent } from './../../autocomplete-with-add/autocomplete-with-add.component';
import { MaterialModules } from './../../../../material.module';
import { NotifierService } from '../../../services/notifier.service';
import { AddressService } from '../../../services/address.service';
import { Address } from './../address';

export interface PostOffice{
	Name: string;
	State: string;
	Country: string;
	District: string;
	City: string;
}

@Component({
  selector: 'app-pincode-fetcher',
  standalone: true,
  imports: [MaterialModules, FormsModule, CommonModule, AutocompleteWithAddComponent],
  templateUrl: './pincode-fetcher.component.html',
  styleUrl: './pincode-fetcher.component.scss'
})
export class PincodeFetcherComponent {

  @Output() areaSelected = new EventEmitter<any>();

  @Input() selectedAddress: Address;

  isLoading = false;

  pincode: string = "";
  area: string = "";
  city: string = "";
  country: string = "India";
  state: string="";
  availableAreas: string[] = [];

  address: Address = new Address();

  private notifier = inject(NotifierService);
  private addressService = inject(AddressService);

  constructor(){}

  ngOnChanges(changes: SimpleChanges) {
    if (changes['selectedAddress']) {
      this.address = changes['selectedAddress'].currentValue;
      this.getPincodeDetail(this.address.pc);
    }
  }

  getPincodeDetail(pincode: string=undefined) {
    if(pincode){
      this.address.pc = pincode;
    }

    if(!this.address.pc || this.address.pc === ""){
      return;
    }

    if (!this.address.pc.match("^[0-9]{6,6}$")) {
    	this.notifier.error('Invalid pincode!');
      return;
    }
    this.isLoading = true;
    this.addressService.getPincodeDetail(this.address.pc).subscribe(result=>{
     if(result[0]['Status']==='Success'){
       var postOffices: Array<PostOffice> = result[0]['PostOffice'];

       this.address.s = postOffices[0]['State'];
       this.address.c = postOffices[0]['Country'];
       this.address.ci = postOffices[0]['District'];

       this.availableAreas = postOffices.map(ele=>ele.Name)
     }
     this.isLoading = false;
    });
  }

  areaUpdated(event){
    this.address.ar = event;
    this.areaSelected.emit(this.address);
  }
}
