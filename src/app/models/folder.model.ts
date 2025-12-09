/**
 * Folder types
 */
export enum FolderType {
  SYSTEM = 'system', // Built-in folders
  USER = 'user' // User-created folders
}

/**
 * System folder IDs
 */
export enum SystemFolder {
  INBOX = 'inbox',
  SENT = 'sent',
  DRAFTS = 'drafts',
  TRASH = 'trash',
  STARRED = 'starred',
  SPAM = 'spam'
}

/**
 * Folder interface
 */
export interface Folder {
  id: string;
  name: string;
  type: FolderType;
  parentId?: string; // For nested folders
  emailCount: number;
  unreadCount: number;
  icon?: string;
  color?: string;
  createdAt: Date;
}

/**
 * Create folder request
 */
export interface CreateFolderRequest {
  name: string;
  parentId?: string;
  icon?: string;
  color?: string;
}

/**
 * Update folder request
 */
export interface UpdateFolderRequest {
  name?: string;
  icon?: string;
  color?: string;
}

/**
 * Move emails request
 */
export interface MoveEmailsRequest {
  emailIds: string[];
  targetFolderId: string;
}
