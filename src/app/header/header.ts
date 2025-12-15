import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { SidebarService } from '../sidebar/sidebar.service';
import { AuthService } from '../services/auth.service';
import { SortField } from '../models/email.model';

@Component({
  selector: 'app-header',
  templateUrl: './header.html',
  styleUrls: ['./header.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HeaderComponent {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private authService = inject(AuthService);

  private readonly allowedSortFields = [SortField.DATE, SortField.PRIORITY];

  protected searchQuery = signal('');
  protected sortField = signal<SortField | ''>('');
  protected sortDirection = signal<'asc' | 'desc'>('desc');
  protected readonly SortField = SortField;
  protected headerFiltersOpen = signal(false);
  protected profileMenuOpen = signal(false);
  protected readonly sidebarService = inject(SidebarService);

  // filter controls in header dropdown
  // header no longer stores filter inputs
  // header no longer contains filter inputs; header only toggles the filters panel

  constructor() {
    const qp = this.route.snapshot.queryParamMap;
    const q = qp.get('q') || '';
    const s = qp.get('sort');
    this.searchQuery.set(q);
    if (s && this.allowedSortFields.includes(s as SortField)) {
      this.sortField.set(s as SortField);
    } else {
      this.sortField.set(SortField.DATE);
    }
    this.headerFiltersOpen.set(qp.get('filters') === '1');
    const sd = qp.get('sortDir');
    if (sd === 'asc' || sd === 'desc') this.sortDirection.set(sd);
    // keep in sync when query params change
    this.route.queryParams.subscribe(qparams => {
      this.searchQuery.set(qparams['q'] || '');
      if (qparams['sort'] !== undefined && qparams['sort'] !== null && this.allowedSortFields.includes(qparams['sort'] as SortField)) {
        this.sortField.set(qparams['sort'] as SortField);
      }
      if (qparams['sortDir'] === 'asc' || qparams['sortDir'] === 'desc') {
        this.sortDirection.set(qparams['sortDir']);
      }
      this.headerFiltersOpen.set(qparams['filters'] === '1');
    });
  }

  onSearchEnter() {
    const q = this.searchQuery().trim();
    this.router.navigate([], { relativeTo: this.route, queryParams: { q: q || null }, queryParamsHandling: 'merge' });
  }

  toggleSidebar() {
    this.sidebarService.toggle();
  }

  protected onSortChange(e: Event) {
    const val = (e.target as HTMLSelectElement).value as SortField;
    if (!this.allowedSortFields.includes(val)) return;
    this.sortField.set(val || '');
    const sortDir = this.sortDirection();
    this.router.navigate([], { relativeTo: this.route, queryParams: { sort: val || null, sortDir }, queryParamsHandling: 'merge' });
  }

  protected toggleSortDirection() {
    const next = this.sortDirection() === 'asc' ? 'desc' : 'asc';
    this.sortDirection.set(next);
    this.router.navigate([], { relativeTo: this.route, queryParams: { sortDir: next }, queryParamsHandling: 'merge' });
  }

  protected toggleFilters() {
    const current = this.route.snapshot.queryParamMap.get('filters') === '1';
    this.router.navigate([], { relativeTo: this.route, queryParams: { filters: current ? null : '1' }, queryParamsHandling: 'merge' });
  }

  protected toggleProfileMenu() {
    this.profileMenuOpen.set(!this.profileMenuOpen());
  }

  protected logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  // helper for setting individual filter params
  // values like empty string/null will remove the param
  protected setHeaderFilter(key: string, value: any) {
    const qp: any = {};
    if (value === undefined || value === '' || value === null) qp[key] = null; else qp[key] = value;
    this.router.navigate([], { relativeTo: this.route, queryParams: qp, queryParamsHandling: 'merge' });
  }
}