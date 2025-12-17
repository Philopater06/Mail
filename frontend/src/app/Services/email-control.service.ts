import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class EmailControlService {
  // Search state
  searchWord = signal('');
  
  // Sort state
  sortMethod = signal<'byDate' | 'byPriority'>('byDate');
  sortOrder = signal<'asc' | 'desc'>('desc');
  
  // Filter panel visibility
  showFilterPanel = signal(false);
  
  // Trigger reload signal
  triggerReload = signal(0);

  setSearch(word: string) {
    this.searchWord.set(word);
    this.triggerReload.update(v => v + 1);
  }

  setSorting(method: 'byDate' | 'byPriority', order: 'asc' | 'desc') {
    this.sortMethod.set(method);
    this.sortOrder.set(order);
    this.triggerReload.update(v => v + 1);
  }

  toggleFilterPanel() {
    this.showFilterPanel.update(v => !v);
  }

  resetAll() {
    this.searchWord.set('');
    this.sortMethod.set('byDate');
    this.sortOrder.set('desc');
    this.showFilterPanel.set(false);
  }
}
