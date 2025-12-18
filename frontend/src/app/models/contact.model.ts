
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

export interface CreateContactRequest {
  name: string;
  emails: string[];
  phone?: string;
  notes?: string;
}

export interface UpdateContactRequest {
  name?: string;
  emails?: string[];
  phone?: string;
  notes?: string;
  isFavorite?: boolean;
}

export enum ContactSortField {
  NAME = 'name',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt'
}

export interface ContactSearchParams {
  query: string;
  searchIn: ('name' | 'email')[];
}
