
export enum FolderType {
  SYSTEM = 'system', // Built-in folders
  USER = 'user' // User-created folders
}

export enum SystemFolder {
  INBOX = 'inbox',
  SENT = 'sent',
  DRAFTS = 'drafts',
  TRASH = 'trash'
}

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

export interface CreateFolderRequest {
  name: string;
  parentId?: string;
  icon?: string;
  color?: string;
}

export interface UpdateFolderRequest {
  name?: string;
  icon?: string;
  color?: string;
}

export interface MoveEmailsRequest {
  emailIds: string[];
  targetFolderId: string;
}
