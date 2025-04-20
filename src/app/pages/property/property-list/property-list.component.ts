import { Component, OnInit, inject, OnDestroy } from '@angular/core';
import { PropertyService } from './../property.service';
import { Property } from './../property';
import { MaterialModules } from './../../../../material.module';
import { InfiniteScrollModule } from 'ngx-infinite-scroll';
import { Router } from '@angular/router';
import { SharedModule } from '../../../shared.module';
import { ImageViewerDialogComponent } from '../../../components/image-viewer-dialog/image-viewer-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { AuthenticationService } from './../../../services/auth-services/authentication.service';
import { debounceTime, Subject, takeUntil } from 'rxjs';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-property-list',
  standalone: true,
  imports: [SharedModule, MaterialModules, InfiniteScrollModule, ReactiveFormsModule],
  templateUrl: './property-list.component.html',
  styleUrls: ['./property-list.component.scss']
})
export class PropertyListComponent implements OnInit, OnDestroy {
  properties: Property[] = [];
  page: number = 1;
  limit: number = 10;
  loading = false;
  allLoaded = false;

  // Filter states
  searchTerm: string = '';
  selectedType: string = '';
  minPrice?: number;
  maxPrice?: number;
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
  // propertyTypes: string[] = ['Apartment', 'Villa', 'Plot', 'Commercial'];

  // Filter controls
  searchControl = new FormControl('');
  typeControl = new FormControl('');
  minPriceControl = new FormControl('');
  maxPriceControl = new FormControl('');

  isLoggedIn: boolean = false;

  formatLabel(value: number): string {
    if (value >= 1000) {
      return Math.round(value / 100000) + 'L';
    }

    return `${value}`;
  }

  private destroy$ = new Subject<void>();
  dialog: MatDialog = inject(MatDialog);
  router: Router = inject(Router);
  authService: AuthenticationService = inject(AuthenticationService);

  constructor(private propertyService: PropertyService) {}

  ngOnInit(): void {
    this.loadMore();
    this.setupDebouncedFilters();

    this.authService.isLoggedIn.subscribe(value => {
      this.isLoggedIn = value;
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  setupDebouncedFilters() {
    this.searchControl.valueChanges.pipe(
      debounceTime(1000),
      takeUntil(this.destroy$)
    ).subscribe(val => {
      this.searchTerm = val?.trim() ?? '';
      this.applyFilters();
    });

    this.typeControl.valueChanges.pipe(
      debounceTime(1000),
      takeUntil(this.destroy$)
    ).subscribe(val => {
      this.selectedType = val ?? '';
      this.applyFilters();
    });

    this.minPriceControl.valueChanges.pipe(
      debounceTime(1000),
      takeUntil(this.destroy$)
    ).subscribe(val => {
      this.minPrice = val !== null && val !== '' ? Number(val) : undefined;
      this.applyFilters();
    });

    this.maxPriceControl.valueChanges.pipe(
      debounceTime(1000),
      takeUntil(this.destroy$)
    ).subscribe(val => {
      this.maxPrice = val !== null && val !== '' ? Number(val) : undefined;
      this.applyFilters();
    });
  }

  openImageViewer(images: string[]) {
    this.dialog.open(ImageViewerDialogComponent, {
      data: images,
      panelClass: 'image-viewer-dialog',
    });
  }

  loadMore(): void {
    if (this.loading || this.allLoaded) return;

    this.loading = true;
    this.propertyService.getProperties(
      this.page,
      this.limit,
      this.searchTerm,
      this.selectedType,
      this.minPrice,
      this.maxPrice
    ).subscribe((data: Property[]) => {
      if (data.length < this.limit) {
        this.allLoaded = true;
      }
      this.properties = [...this.properties, ...data];
      this.page++;
      this.loading = false;
    }, () => {
      this.loading = false;
    });
  }

  applyFilters() {
    this.page = 1;
    this.properties = [];
    this.allLoaded = false;
    this.loadMore();
  }

  clearFilters() {
    this.searchControl.setValue('');
    this.typeControl.setValue('');
    this.minPriceControl.setValue('');
    this.maxPriceControl.setValue('');
  }

  viewProperty(prop: Property) {
    this.router.navigate([`property-viewer/${prop.id}`]);
  }

  onAdd(){
    this.router.navigate([`add-edit-property`]);
  }

  onEdit(prop: Property){
    this.router.navigate([`add-edit-property/${prop.id}`]);
  }

  isAuthorized(permission){
    this.authService.authorizeUser(permission);
  }

  isOwner(property){
    return this.authService.getTokenOrOtherStoredData("id")===property.createdBy;
  }
}
