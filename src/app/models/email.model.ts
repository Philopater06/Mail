/**
 * Email priority levels for priority queue implementation
 */
export enum EmailPriority {
  LOW = 1,
  NORMAL = 2,
  HIGH = 3,
  URGENT = 4
}

/**
 * Attachment interface for email attachments
 */
export interface Attachment {
  id: string;
  name: string;
  size: number; // in bytes
  type: string; // MIME type
  url?: string; // URL to download/view the attachment
  file?: File; // For new attachments before upload
}

/**
 * Email interface representing a complete email object
 */
export interface Email {
  id: string;
  subject: string;
  body: string;
  sender: string;
  senderEmail: string;
  recipients: string[]; // Array of email addresses
  cc?: string[];
  bcc?: string[];
  timestamp: Date;
  isRead: boolean;
  isStarred: boolean;
  priority: EmailPriority;
  folderId: string; // ID of the folder this email belongs to
  attachments: Attachment[];
  isDraft: boolean;
  isSent: boolean;
  isDeleted: boolean;
  deletedAt?: Date; // For auto-delete after 30 days
}

/**
 * Simplified email for list view
 */
export interface EmailListItem {
  id: string;
  sender: string;
  senderEmail: string;
  subject: string;
  preview: string; // First few characters of body
  timestamp: Date;
  isRead: boolean;
  isStarred: boolean;
  priority: EmailPriority;
  hasAttachments: boolean;
  attachmentCount: number;
}

/**
 * Draft email interface
 */
export interface DraftEmail {
  id?: string;
  subject: string;
  body: string;
  recipients: string[];
  cc?: string[];
  bcc?: string[];
  attachments: Attachment[];
  priority: EmailPriority;
  savedAt: Date;
}

/**
 * Email composition request
 */
export interface ComposeEmailRequest {
  subject: string;
  body: string;
  recipients: string[];
  cc?: string[];
  bcc?: string[];
  attachments: File[];
  priority: EmailPriority;
}

/**
 * Pagination parameters
 */
export interface PaginationParams {
  page: number;
  pageSize: number;
}

/**
 * Paginated response
 */
export interface PaginatedResponse<T> {
  data: T[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

/**
 * Sort options
 */
export enum SortField {
  DATE = 'date',
  SENDER = 'sender',
  SUBJECT = 'subject',
  PRIORITY = 'priority',
  SIZE = 'size'
}

export enum SortDirection {
  ASC = 'asc',
  DESC = 'desc'
}

export interface SortOptions {
  field: SortField;
  direction: SortDirection;
}

/**
 * Filter options
 */
export interface FilterOptions {
  isRead?: boolean;
  isStarred?: boolean;
  hasAttachments?: boolean;
  priority?: EmailPriority;
  sender?: string;
  recipient?: string;
  subject?: string;
  body?: string;
  dateFrom?: Date;
  dateTo?: Date;
}

/**
 * Search parameters
 */
export interface SearchParams {
  query: string;
  searchIn: ('subject' | 'body' | 'sender' | 'recipients')[];
}
