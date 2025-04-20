import { Component, inject, OnInit, Inject } from '@angular/core';
import { MaterialModules } from './../../../../material.module';
import { ActivatedRoute, Router } from '@angular/router';
import { SharedModule } from '../../../shared.module';
import { PincodeFetcherComponent } from './../../../components/address/pincode-fetcher/pincode-fetcher.component';
import { TagChipInputComponent } from './../../../components/tag-chip-input/tag-chip-input.component';
import { PropertyService } from '../property.service';
import { NotifierService } from '../../../services/notifier.service';
import { AuthenticationService } from './../../../services/auth-services/authentication.service';
import { Address } from './../../../components/address/address';
import { Property } from './../property';

@Component({
  selector: 'app-add-edit-property-details',
  standalone: true,
  imports: [
      MaterialModules, 
      SharedModule, 
      PincodeFetcherComponent, 
      TagChipInputComponent],
  templateUrl: './add-edit-property.component.html',
  styleUrls: ['./add-edit-property.component.scss'],
})
export class AddEditPropertyComponent implements OnInit{
  propertyTypes = [
    { name: 'Apartment', icon: 'apartment', selected: true },
    { name: 'Independent Floor', icon: 'house_siding', selected: false },
    { name: 'Independent House', icon: 'holiday_village', selected: false },
    { name: 'Villa', icon: 'villa', selected: false },
    { name: 'Plot', icon: 'crop_square', selected: false },
    { name: 'Penthouse', icon: 'roofing', selected: false },
    { name: 'Duplex', icon: 'domain', selected: false },
    { name: 'Studio', icon: 'sensor_door', selected: false },
    { name: 'Farm House', icon: 'agriculture', selected: false },
    { name: 'Agricultural Land', icon: 'terrain', selected: false }
  ];

  furnishingOptions = [
    { name: 'Fully Furnished', icon: 'check_box_outline_blank', selected: false },
    { name: 'Semi Furnished', icon: 'check_box_outline_blank', selected: false },
    { name: 'Unfurnished', icon: 'check_box_outline_blank', selected: false }
  ];

  address: Address = new Address();

  selectedProperty: Property = new Property();

  currentStep: number = 1;  // Track which step is active

  title: string = "Post property details";

  constructor(
    private propertyService: PropertyService,
    private notifier: NotifierService,
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthenticationService
  ){}

  ngOnInit(){
    this.route.paramMap.subscribe((params) => {
      const propertyId = params.get('id'); // Get ID from route
      if(propertyId){
        this.propertyService.getPropertyById(propertyId).subscribe(result => {
          if(result['createdBy'] !== this.authService.getTokenOrOtherStoredData("id")){
            this.notifier.error("You are not authorized to access this page");
            this.authService.redirectUrl = this.route.snapshot.url.map(segment => segment.path).join('/');
            console.log(this.authService.redirectUrl);
            this.router.navigate(['/login']);
          }
          this.selectedProperty = result;
          this.address.ci = this.selectedProperty.city;
          this.address.s = this.selectedProperty.state;
          this.address.pc = this.selectedProperty.pincode;
          this.address.ar = this.selectedProperty.area;

          const foundProperty = this.propertyTypes.find(p => p.name === this.selectedProperty.pt);  
          this.selectPropertyType(foundProperty)
        });
      }else{
        this.title = "Update property details";
      }
    });
  }  

  nextStep() {
    if (this.currentStep < 3) { // Increase step count
      if(this.selectedProperty.id){
        this.postProperty();
      }
      this.currentStep++;
    }
  }

  previousStep() {
    if (this.currentStep > 1) { // Decrease step count
      this.currentStep--;
    }
  }

  selectPropertyType(property: any) {
    this.propertyTypes.forEach(p => p.selected = false);
    property.selected = true;

    this.selectedProperty.pt = property.name;
  }
  
  selectFurnishType(option: any) {
    this.furnishingOptions.forEach(f => f.selected = false);
    option.selected = true;
    this.selectedProperty.ft = option.name;
  }

  areaSelected(event){
    this.selectedProperty.city = event.ci;
    this.selectedProperty.area = event.ar;
    this.selectedProperty.pincode = event.pc;
    this.selectedProperty.state = event.s;
  }

  postProperty(){
    if(!this.selectedProperty.id){
      this.propertyService.add(this.selectedProperty).subscribe(response=>{
        if(response.success){
          this.selectedProperty.id = response.id;
          this.notifier.success("Property posted successfully"); 
          this.nextStep();
        }else{
          this.notifier.error("Propery could not be posted");
        }
      });  
    }else{
      this.propertyService.update(this.selectedProperty).subscribe(response=>{
        if(response.success){
          this.notifier.success("Property updated successfully");  
          this.nextStep();
        }else{
          this.notifier.error("Propery could not be updated");
        }
      });
    }
  }

  assetsUploaded(event, type){
    this.selectedProperty.assets.imgs.push(event);
    this.propertyService.update(this.selectedProperty).subscribe(response=>{
      console.log(response);
      if(response.success){
        this.notifier.success("Property updated successfully");  
      }else{
        this.notifier.error("Propery could not be updated");
      }
    });
  }  

  amenitiesUpdated(event, type){
    if(!this.selectedProperty.ameneties){
      this.selectedProperty.ameneties = [];
    }
    this.selectedProperty.ameneties = event;    
  }
}
