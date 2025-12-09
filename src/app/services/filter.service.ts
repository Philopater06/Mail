import { Injectable, signal } from '@angular/core';
import { Observable, of, delay } from 'rxjs';
import { 
  FilterRule, 
  CreateFilterRuleRequest, 
  UpdateFilterRuleRequest
} from '../models/filter.model';

/**
 * Filter Service with Backend Integration Points
 * 
 * Manages email filter rules for automatic email organization
 */
@Injectable({
  providedIn: 'root'
})
export class FilterService {
  private readonly API_URL = 'http://localhost:8080/api';
  
  private mockFilters = signal<FilterRule[]>(this.generateMockFilters());

  /**
   * Get all filter rules
   * 
   * BACKEND INTEGRATION:
   * HTTP GET: ${API_URL}/filters
   * Response: FilterRule[]
   */
  getAllFilters(): Observable<FilterRule[]> {
    // TODO: Replace with actual HTTP call
    // return this.http.get<FilterRule[]>(`${this.API_URL}/filters`);

    return of(this.mockFilters()).pipe(delay(200));
  }

  /**
   * Get filter by ID
   * 
   * BACKEND INTEGRATION:
   * HTTP GET: ${API_URL}/filters/{id}
   * Response: FilterRule
   */
  getFilterById(id: string): Observable<FilterRule | undefined> {
    // TODO: Replace with actual HTTP call
    // return this.http.get<FilterRule>(`${this.API_URL}/filters/${id}`);

    const filter = this.mockFilters().find(f => f.id === id);
    return of(filter).pipe(delay(200));
  }

  /**
   * Create new filter rule
   * 
   * BACKEND INTEGRATION:
   * HTTP POST: ${API_URL}/filters
   * Body: CreateFilterRuleRequest
   * Response: FilterRule
   */
  createFilter(request: CreateFilterRuleRequest): Observable<FilterRule> {
    // TODO: Replace with actual HTTP call
    // return this.http.post<FilterRule>(`${this.API_URL}/filters`, request);

    const newFilter: FilterRule = {
      id: `filter-${Date.now()}`,
      name: request.name,
      isActive: true,
      conditions: request.conditions,
      action: request.action,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.mockFilters.update(filters => [...filters, newFilter]);
    return of(newFilter).pipe(delay(300));
  }

  /**
   * Update filter rule
   * 
   * BACKEND INTEGRATION:
   * HTTP PUT: ${API_URL}/filters/{id}
   * Body: UpdateFilterRuleRequest
   * Response: FilterRule
   */
  updateFilter(id: string, request: UpdateFilterRuleRequest): Observable<FilterRule> {
    // TODO: Replace with actual HTTP call
    // return this.http.put<FilterRule>(`${this.API_URL}/filters/${id}`, request);

    let updatedFilter: FilterRule | undefined;
    this.mockFilters.update(filters => 
      filters.map(f => {
        if (f.id === id) {
          updatedFilter = { ...f, ...request, updatedAt: new Date() };
          return updatedFilter;
        }
        return f;
      })
    );

    return of(updatedFilter!).pipe(delay(300));
  }

  /**
   * Delete filter rule
   * 
   * BACKEND INTEGRATION:
   * HTTP DELETE: ${API_URL}/filters/{id}
   */
  deleteFilter(id: string): Observable<void> {
    // TODO: Replace with actual HTTP call
    // return this.http.delete<void>(`${this.API_URL}/filters/${id}`);

    this.mockFilters.update(filters => filters.filter(f => f.id !== id));
    return of(void 0).pipe(delay(200));
  }

  /**
   * Toggle filter active status
   * 
   * BACKEND INTEGRATION:
   * HTTP PATCH: ${API_URL}/filters/{id}/toggle
   */
  toggleFilter(id: string): Observable<FilterRule> {
    // TODO: Replace with actual HTTP call
    // return this.http.patch<FilterRule>(`${this.API_URL}/filters/${id}/toggle`, {});

    let updatedFilter: FilterRule | undefined;
    this.mockFilters.update(filters => 
      filters.map(f => {
        if (f.id === id) {
          updatedFilter = { ...f, isActive: !f.isActive, updatedAt: new Date() };
          return updatedFilter;
        }
        return f;
      })
    );

    return of(updatedFilter!).pipe(delay(200));
  }

  /**
   * Apply filters to an email
   * This is typically done automatically by the backend when receiving new emails
   * 
   * BACKEND INTEGRATION:
   * HTTP POST: ${API_URL}/filters/apply
   * Body: { emailId: string }
   * Response: { appliedFilters: string[], targetFolderId?: string }
   */
  applyFilters(emailId: string): Observable<{ appliedFilters: string[], targetFolderId?: string }> {
    // TODO: Replace with actual HTTP call
    // return this.http.post<any>(`${this.API_URL}/filters/apply`, { emailId });

    return of({ appliedFilters: [], targetFolderId: undefined }).pipe(delay(200));
  }

  // Helper to generate mock filters
  private generateMockFilters(): FilterRule[] {
    return [
      {
        id: 'filter-1',
        name: 'Important from Boss',
        isActive: true,
        conditions: [
          {
            field: 'sender',
            operator: 'equals',
            value: 'boss@company.com'
          }
        ],
        action: {
          type: 'star'
        },
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'filter-2',
        name: 'Newsletter to folder',
        isActive: true,
        conditions: [
          {
            field: 'subject',
            operator: 'contains',
            value: 'newsletter'
          }
        ],
        action: {
          type: 'move',
          targetFolderId: 'newsletters'
        },
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];
  }
}