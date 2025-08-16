import {
  ApplicationRef,
  ComponentRef,
  Injectable,
  Injector,
  createComponent,
} from '@angular/core';
import { HtmlEditorSidebarComponent } from './html-editor-sidebar.component';

@Injectable({ providedIn: 'root' })
export class EditorSidebarService {
  private componentRef: ComponentRef<HtmlEditorSidebarComponent> | null = null;

  constructor(
    private injector: Injector,
    private appRef: ApplicationRef
  ) {}

  open(html: string, onSave: (updatedHtml: string) => void): void {
    if (this.componentRef) return;

    this.componentRef = createComponent(HtmlEditorSidebarComponent, {
      environmentInjector: this.appRef.injector,
      elementInjector: this.injector,
    });

    this.componentRef.instance.html = html;

    this.componentRef.instance.saveHtml.subscribe((updated) => {
      onSave(updated);
      this.close();
    });

    this.componentRef.instance.closeSidebar.subscribe(() => {
      this.close();
    });

    this.appRef.attachView(this.componentRef.hostView);
    const domElem = (this.componentRef.hostView as any).rootNodes[0] as HTMLElement;
    document.body.appendChild(domElem);
  }

  close(): void {
    if (!this.componentRef) return;

    this.appRef.detachView(this.componentRef.hostView);
    this.componentRef.destroy();
    this.componentRef = null;
  }
}
