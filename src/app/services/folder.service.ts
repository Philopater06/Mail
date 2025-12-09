import { Injectable, signal } from '@angular/core';
import { Observable, of, delay } from 'rxjs';
import { 
  Folder, 
  FolderType, 
  SystemFolder,
  CreateFolderRequest, 
  UpdateFolderRequest,
  MoveEmailsRequest
} from '../models/folder.model';

/**
 * Folder Service with Backend Integration Points
 * 
 * This service manages email folders with commented backend integration points.
 */
@Injectable({
  providedIn: 'root'
})
export class FolderService {
  // Base API URL
  private readonly API_URL = 'http://localhost:8080/api';

  // Mock data for development
  private mockFolders = signal<Folder[]>(this.generateDefaultFolders());

  /**
   * Get all folders (system and user-created)
   * 
   * BACKEND INTEGRATION:
   * HTTP GET: ${API_URL}/folders
   * Response: Folder[]
   */
  getAllFolders(): Observable<Folder[]> {
    // TODO: Replace with actual HTTP call
    // return this.http.get<Folder[]>(`${this.API_URL}/folders`);

    return of(this.mockFolders()).pipe(delay(200));
  }

  /**
   * Get folder by ID
   * 
   * BACKEND INTEGRATION:
   * HTTP GET: ${API_URL}/folders/{id}
   * Response: Folder
   */
  getFolderById(id: string): Observable<Folder | undefined> {
    // TODO: Replace with actual HTTP call
    // return this.http.get<Folder>(`${this.API_URL}/folders/${id}`);

    const folder = this.mockFolders().find(f => f.id === id);
    return of(folder).pipe(delay(200));
  }

  /**
   * Create a new user folder
   * 
   * BACKEND INTEGRATION:
   * HTTP POST: ${API_URL}/folders
   * Body: CreateFolderRequest
   * Response: Folder
   */
  createFolder(request: CreateFolderRequest): Observable<Folder> {
    // TODO: Replace with actual HTTP call
    // return this.http.post<Folder>(`${this.API_URL}/folders`, request);

    const newFolder: Folder = {
      id: `folder-${Date.now()}`,
      name: request.name,
      type: FolderType.USER,
      parentId: request.parentId,
      emailCount: 0,
      unreadCount: 0,
      icon: request.icon || '📁',
      color: request.color || '#666',
      createdAt: new Date()
    };

    this.mockFolders.update(folders => [...folders, newFolder]);
    return of(newFolder).pipe(delay(300));
  }

  /**
   * Update folder (rename, change icon/color)
   * 
   * BACKEND INTEGRATION:
   * HTTP PUT: ${API_URL}/folders/{id}
   * Body: UpdateFolderRequest
   * Response: Folder
   */
  updateFolder(id: string, request: UpdateFolderRequest): Observable<Folder> {
    // TODO: Replace with actual HTTP call
    // return this.http.put<Folder>(`${this.API_URL}/folders/${id}`, request);

    let updatedFolder: Folder | undefined;
    this.mockFolders.update(folders => 
      folders.map(f => {
        if (f.id === id) {
          updatedFolder = { ...f, ...request };
          return updatedFolder;
        }
        return f;
      })
    );

    return of(updatedFolder!).pipe(delay(300));
  }

  /**
   * Delete user folder
   * 
   * BACKEND INTEGRATION:
   * HTTP DELETE: ${API_URL}/folders/{id}
   * Note: System folders cannot be deleted
   */
  deleteFolder(id: string): Observable<void> {
    // TODO: Replace with actual HTTP call
    // return this.http.delete<void>(`${this.API_URL}/folders/${id}`);

    this.mockFolders.update(folders => folders.filter(f => f.id !== id));
    return of(void 0).pipe(delay(200));
  }

  /**
   * Move emails to a different folder
   * 
   * BACKEND INTEGRATION:
   * HTTP POST: ${API_URL}/folders/move-emails
   * Body: MoveEmailsRequest
   */
  moveEmailsToFolder(request: MoveEmailsRequest): Observable<void> {
    // TODO: Replace with actual HTTP call
    // return this.http.post<void>(`${this.API_URL}/folders/move-emails`, request);

    // This will be handled by EmailService.moveToFolder
    return of(void 0).pipe(delay(200));
  }

  /**
   * Update folder email counts
   * Called after email operations to refresh counts
   * 
   * BACKEND INTEGRATION:
   * This might be done automatically by the backend or via:
   * HTTP GET: ${API_URL}/folders/{id}/counts
   * Response: { emailCount: number, unreadCount: number }
   */
  updateFolderCounts(folderId: string, emailCount: number, unreadCount: number): void {
    this.mockFolders.update(folders => 
      folders.map(f => f.id === folderId ? { ...f, emailCount, unreadCount } : f)
    );
  }

  // Helper to generate default system folders
  private generateDefaultFolders(): Folder[] {
    return [
      {
        id: SystemFolder.INBOX,
        name: 'Inbox',
        type: FolderType.SYSTEM,
        emailCount: 42,
        unreadCount: 12,
        icon: '📥',
        color: '#1a73e8',
        createdAt: new Date()
      },
      {
        id: SystemFolder.STARRED,
        name: 'Starred',
        type: FolderType.SYSTEM,
        emailCount: 8,
        unreadCount: 2,
        icon: '⭐',
        color: '#f9ab00',
        createdAt: new Date()
      },
      {
        id: SystemFolder.SENT,
        name: 'Sent',
        type: FolderType.SYSTEM,
        emailCount: 28,
        unreadCount: 0,
        icon: '📤',
        color: '#34a853',
        createdAt: new Date()
      },
      {
        id: SystemFolder.DRAFTS,
        name: 'Drafts',
        type: FolderType.SYSTEM,
        emailCount: 5,
        unreadCount: 5,
        icon: '📝',
        color: '#fbbc04',
        createdAt: new Date()
      },
      {
        id: SystemFolder.TRASH,
        name: 'Trash',
        type: FolderType.SYSTEM,
        emailCount: 3,
        unreadCount: 0,
        icon: '🗑️',
        color: '#ea4335',
        createdAt: new Date()
      },
      {
        id: SystemFolder.SPAM,
        name: 'Spam',
        type: FolderType.SYSTEM,
        emailCount: 15,
        unreadCount: 15,
        icon: '🚫',
        color: '#ea4335',
        createdAt: new Date()
      }
    ];
  }
}