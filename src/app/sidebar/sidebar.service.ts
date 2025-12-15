import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class SidebarService {
  private collapsed = signal(false);

  isCollapsed() {
    return this.collapsed();
  }

  toggle() {
    this.collapsed.update(v => !v);
  }

  setCollapsed(v: boolean) {
    this.collapsed.set(v);
  }
}
