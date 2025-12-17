/**
 * Contact interface
 */
export interface Contact {
  id: string;
  name: string;
  emails: string[]; // Multiple email addresses
  phone?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
  isFavorite: boolean;
}

/**
 * Create contact request
 */
export interface CreateContactRequest {
  name: string;
  emails: string[];
  phone?: string;
  notes?: string;
}

/**
 * Update contact request
 */
export interface UpdateContactRequest {
  name?: string;
  emails?: string[];
  phone?: string;
  notes?: string;
  isFavorite?: boolean;
}

/**
 * Contact sort options
 */
export enum ContactSortField {
  NAME = 'name',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt'
}

/**
 * Contact search parameters
 */
export interface ContactSearchParams {
  query: string;
  searchIn: ('name' | 'email')[];
}
