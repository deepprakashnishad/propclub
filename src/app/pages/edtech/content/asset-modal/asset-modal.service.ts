// asset-modal.service.ts
import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { AssetModalComponent } from './asset-modal.component';

@Injectable({
  providedIn: 'root'
})
export class AssetModalService {
  constructor(private dialog: MatDialog) {}

  open(assets: any[]): void {
    this.dialog.open(AssetModalComponent, {
      width: '600px',
      maxHeight: '80vh',
      data: { assets },
      panelClass: 'asset-modal-panel'
    });
  }
}