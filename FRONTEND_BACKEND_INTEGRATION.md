# Frontend-Backend Integration Summary

## Overview
This document summarizes how the Angular frontend has been integrated with the Spring Boot backend to achieve full email management functionality. All frontend components now call the appropriate backend endpoints without implementing business logic locally.

---

## Backend Endpoints Reference

### 1. Display Controller (`/display`)
**Base URL:** `http://localhost:8081/display`

#### POST `/display/paginateBySearch/{userId}`
- **Purpose:** Default method for displaying emails with search capability
- **Parameters:**
  - `userId` (path): User ID
  - `type` (query): Folder type (inbox, sent, trash, draft)
  - `word` (query): Search keyword (empty string for all)
  - `page` (query): Page number (1-based)
- **Body:** `SortStrategyDto` - Contains sorting preferences
  ```json
  {
    "method": "byDate" | "byPriority",
    "sortBy": "asc" | "desc"
  }
  ```
- **Returns:** `PaginatedDto` containing mails array and totalPages
- **Frontend Usage:** Default view for all folders, activated when user searches

#### POST `/display/paginateByFilter/{userId}`
- **Purpose:** Display emails filtered by specific criteria
- **Parameters:**
  - `userId` (path): User ID
  - `type` (query): Folder type (inbox, sent, trash, draft)
  - `page` (query): Page number (1-based)
- **Body:** `MailFilterDto` - Contains filter criteria and sorting
  ```json
  {
    "sender": "string",
    "receiver": "string",
    "subject": "string",
    "body": "string",
    "priority": number,
    "attachment": boolean,
    "createdDate": "string",
    "sorting": {
      "method": "byDate" | "byPriority",
      "sortBy": "asc" | "desc"
    }
  }
  ```
- **Returns:** `PaginatedDto` containing filtered mails and totalPages
- **Frontend Usage:** Activated when user applies specific filters

### 2. Draft Controller (`/draft`)
**Base URL:** `http://localhost:8081/draft`

#### POST `/draft/makeDraft/{userId}`
- **Purpose:** Create a new draft email
- **Content-Type:** `multipart/form-data`
- **Parameters:**
  - `userId` (path): User ID
- **Form Parts:**
  - `draft` (JSON): MailRequestDto
  - `files` (optional): MultipartFile[]
- **Returns:** ResponseEntity with created draft
- **Frontend Usage:** Save draft button in compose window

#### POST `/draft/editDraft/{userId}`
- **Purpose:** Update an existing draft
- **Content-Type:** `multipart/form-data`
- **Parameters:**
  - `userId` (path): User ID
  - `id` (query): Draft ID to edit
- **Form Parts:**
  - `draft` (JSON): MailRequestDto
  - `files` (optional): MultipartFile[]
- **Returns:** ResponseEntity with updated draft
- **Frontend Usage:** Edit draft functionality

#### DELETE `/draft/deleteDraft/{userId}`
- **Purpose:** Delete a draft email
- **Parameters:**
  - `userId` (path): User ID
- **Body:** Draft ID (Long)
- **Returns:** ResponseEntity with success message
- **Frontend Usage:** Delete draft button

### 3. Mail Controller (`/mail`)
**Base URL:** `http://localhost:8081/mail`

#### POST `/mail/sendEmail/{userId}`
- **Purpose:** Send a draft email (convert draft to sent)
- **Parameters:**
  - `userId` (path): User ID
- **Body:** Mail ID (Long)
- **Returns:** ResponseEntity with success message
- **Frontend Usage:** Send button for drafts

#### DELETE `/mail/deleteEmail/{userId}`
- **Purpose:** Permanently delete an email
- **Parameters:**
  - `userId` (path): User ID
- **Body:** Mail ID (Long)
- **Returns:** ResponseEntity with success message
- **Frontend Usage:** Permanent delete from trash

#### GET `/mail/{userId}`
- **Purpose:** Get all inbox emails (not paginated)
- **Parameters:**
  - `userId` (path): User ID
- **Returns:** List of Mail objects
- **Frontend Usage:** Quick inbox access (optional)

### 4. Trash Controller (`/trash`)
**Base URL:** `http://localhost:8081/trash`

#### POST `/trash/moveToTrash/{userId}`
- **Purpose:** Move an email to trash folder
- **Parameters:**
  - `userId` (path): User ID
- **Body:** Mail ID (Long)
- **Returns:** ResponseEntity with success message
- **Frontend Usage:** Delete button (soft delete)

#### POST `/trash/restoreFromTrash/{userId}`
- **Purpose:** Restore an email from trash to original folder
- **Parameters:**
  - `userId` (path): User ID
- **Body:** Mail ID (Long)
- **Returns:** ResponseEntity with success message
- **Frontend Usage:** Restore button in trash view

### 5. Contact Controller (`/contacts`)
**Base URL:** `http://localhost:8081/contacts`

#### POST `/contacts/add`
- **Purpose:** Create a new contact
- **Parameters:**
  - `userId` (query): User ID
- **Body:** ContactRequestDto
- **Returns:** Created contact

#### GET `/contacts/list`
- **Purpose:** Get all contacts for a user
- **Parameters:**
  - `userId` (query): User ID
- **Returns:** List of Contact objects

#### PUT `/contacts/update/{id}`
- **Purpose:** Update an existing contact
- **Parameters:**
  - `id` (path): Contact ID
- **Body:** ContactRequestDto
- **Returns:** Updated contact

#### DELETE `/contacts/delete/{id}`
- **Purpose:** Delete a contact
- **Parameters:**
  - `id` (path): Contact ID
- **Returns:** Success message

#### GET `/contacts/search`
- **Purpose:** Search contacts by name or email
- **Parameters:**
  - `userId` (query): User ID
  - `query` (query): Search term
- **Returns:** List of matching Contact objects

### 6. User Controller (`/user`)
**Base URL:** `http://localhost:8081/user`

#### POST `/user/register`
- **Purpose:** Register a new user account
- **Body:** UserRequestDto (email, password, name)
- **Returns:** Created user or error message
- **Frontend Usage:** Registration page

#### POST `/user/login`
- **Purpose:** Authenticate user and return user data
- **Body:** UserRequestDto (email, password)
- **Returns:** User object or error message
- **Frontend Usage:** Login page

#### DELETE `/user/deleteUser`
- **Purpose:** Delete a user account
- **Body:** User ID (Long)
- **Returns:** Success message

#### GET `/user/getAll`
- **Purpose:** Get all users (admin function)
- **Returns:** List of User objects

---

## Frontend Service Implementation

### 1. MailService (`mail.service.ts`)
**Location:** `frontend/src/app/Services/mail.service.ts`

**Methods:**
- `paginateBySearch()` - Calls `/display/paginateBySearch` (DEFAULT method)
- `paginateByFilter()` - Calls `/display/paginateByFilter` (when filters applied)
- `sendEmail()` - Calls `/mail/sendEmail`
- `deleteEmail()` - Calls `/mail/deleteEmail`
- `getAllInboxEmails()` - Calls `/mail/{userId}`

**Console Logging:** All methods log request parameters and responses

### 2. ComposeService (`compose.service.ts`)
**Location:** `frontend/src/app/Services/compose.service.ts`

**Methods:**
- `saveDraft()` - Calls `/draft/makeDraft` with multipart form data
- `editDraft()` - Calls `/draft/editDraft` with multipart form data
- `deleteDraft()` - Calls `/draft/deleteDraft`

**Console Logging:** All methods log draft data and file count

### 3. TrashService (`trash.service.ts`)
**Location:** `frontend/src/app/Services/trash.service.ts`

**Methods:**
- `moveToTrash()` - Calls `/trash/moveToTrash`
- `restoreFromTrash()` - Calls `/trash/restoreFromTrash`

**Console Logging:** All methods log mail IDs and responses

### 4. ContactService (`contact.service.ts`)
**Location:** `frontend/src/app/Services/contact.service.ts`

**Methods:**
- `addContact()` - Calls `/contacts/add`
- `getContacts()` - Calls `/contacts/list`
- `updateContact()` - Calls `/contacts/update`
- `deleteContact()` - Calls `/contacts/delete`
- `searchContacts()` - Calls `/contacts/search`

**Console Logging:** All methods log operations and results

### 5. UserService (`user.service.ts`)
**Location:** `frontend/src/app/Services/user.service.ts`

**Methods:**
- `register()` - Calls `/user/register`
- `login()` - Calls `/user/login`
- `deleteUser()` - Calls `/user/deleteUser`
- `getAllUsers()` - Calls `/user/getAll`

**Console Logging:** All methods log authentication operations

---

## Component Integration

### 1. ListComponent (`email/list`)
**Location:** `frontend/src/app/email/list/list.ts`

**Key Features:**
- **Default Mode:** Uses `paginateBySearch` endpoint with empty search string
- **Search Mode:** Uses `paginateBySearch` endpoint with search keyword
- **Filter Mode:** Uses `paginateByFilter` endpoint when filters are applied
- **Dynamic Switching:** Automatically selects correct endpoint based on user action

**User Actions:**
- Type in search box → `paginateBySearch`
- Apply filters → `paginateByFilter`
- Change folder → Reset to `paginateBySearch`
- Change sorting → Uses current mode (search or filter)
- Pagination → Maintains current mode

**Available Filters:**
- Sender email
- Receiver email
- Subject
- Body text
- Priority (1-4)
- Has attachment
- Created date

**No Frontend Logic:**
- No pagination logic (handled by backend)
- No filtering logic (handled by backend)
- No sorting logic (handled by backend)
- Only maintains UI state and calls appropriate endpoints

### 2. ComposeComponent (`compose`)
**Location:** `frontend/src/app/compose/compose.ts`

**Actions:**
- **Save Draft:** Calls `ComposeService.saveDraft()`
- **Send Email:** Calls `ComposeService.saveDraft()` then `MailService.sendEmail()`
- **File Attachments:** Sends files via multipart form data

**Form Data:**
- Recipient emails
- Subject
- Body
- Priority (1-4)
- Attachments (optional)

### 3. LoginComponent (`login`)
**Location:** `frontend/src/app/login/login.ts`

**Actions:**
- Calls `UserService.login()`
- Stores user data in localStorage
- Navigates to inbox on success

### 4. RegisterComponent (`register`)
**Location:** `frontend/src/app/register/register.ts`

**Actions:**
- Calls `UserService.register()`
- Navigates to login on success

### 5. DetailComponent (`email/detail`)
**Location:** `frontend/src/app/email/detail/detail.ts`

**Actions:**
- Loads email details using `paginateBySearch`
- Move to trash
- Delete permanently
- Restore from trash
- Send draft

---

## Data Flow Architecture

### Search Flow (Default)
```
User loads folder
    ↓
ListComponent.loadEmails()
    ↓
MailService.paginateBySearch(userId, folderType, "", sorting, page)
    ↓
Backend: POST /display/paginateBySearch/{userId}?type={type}&word=&page={page}
    ↓
Backend processes: Fetch → Sort → Paginate
    ↓
Returns: { mails: Mail[], totalPages: number }
    ↓
Frontend displays results
    ↓
Console logs all data
```

### Filter Flow
```
User applies filters
    ↓
ListComponent.applyFilters()
    ↓
MailService.paginateByFilter(userId, folderType, filterCriteria, page)
    ↓
Backend: POST /display/paginateByFilter/{userId}?type={type}&page={page}
    ↓
Backend processes: Fetch → Filter → Sort → Paginate
    ↓
Returns: { mails: Mail[], totalPages: number }
    ↓
Frontend displays filtered results
    ↓
Console logs all data
```

### Compose Flow
```
User composes email
    ↓
ComposeComponent.sendEmail() or saveDraft()
    ↓
ComposeService.saveDraft(userId, draftData, files)
    ↓
Backend: POST /draft/makeDraft/{userId} (multipart/form-data)
    ↓
Backend creates draft with attachments
    ↓
If sending: MailService.sendEmail(userId, draftId)
    ↓
Backend: POST /mail/sendEmail/{userId}
    ↓
Draft converted to sent email
    ↓
Console logs all operations
```

### Trash Flow
```
User deletes email
    ↓
ListComponent.moveToTrash(mailId)
    ↓
TrashService.moveToTrash(userId, mailId)
    ↓
Backend: POST /trash/moveToTrash/{userId}
    ↓
Email moved to trash folder
    ↓
List reloaded
    ↓
Console logs operation
```

---

## Console Logging

All service methods include comprehensive console logging using emojis for easy identification:

- 📧 `paginateBySearch` - Search operation
- 🔍 `paginateByFilter` - Filter operation
- 💾 `makeDraft` / `editDraft` - Draft operations
- 📤 `sendEmail` - Send operation
- 🗑️ `deleteEmail` / `moveToTrash` / `deleteDraft` - Delete operations
- ♻️ `restoreFromTrash` - Restore operation
- 🔐 `login` - Login operation
- 📝 `register` - Registration operation
- ✅ Success responses
- ❌ Error responses

### Example Console Output:
```
📧 Calling paginateBySearch - Folder: inbox, Page: 1, Search: ""
✅ paginateBySearch Response: {mails: Array(10), totalPages: 3}
   - Returned 10 emails
   - Total Pages: 3

🔍 Calling paginateByFilter - Folder: inbox, Page: 1
   Filters: {sender: "john@example.com", priority: 3, sorting: {...}}
✅ paginateByFilter Response: {mails: Array(5), totalPages: 1}
   - Returned 5 filtered emails
   - Total Pages: 1
```

---

## Key Design Principles

### 1. No Business Logic in Frontend
- ✅ Frontend only maintains UI state (signals, variables)
- ✅ All pagination handled by backend
- ✅ All filtering handled by backend
- ✅ All sorting handled by backend
- ✅ All search handled by backend
- ❌ No frontend-side data manipulation

### 2. Endpoint Selection Logic
- **Default:** `paginateBySearch` with empty search string
- **When searching:** `paginateBySearch` with search keyword
- **When filtering:** `paginateByFilter` with filter criteria
- Folder type always passed to appropriate endpoint

### 3. Type Safety
- All DTOs match backend structures exactly
- TypeScript interfaces mirror Java DTOs
- Proper typing for all observables

### 4. Error Handling
- All service calls include error handlers
- Errors logged to console with ❌ emoji
- User-friendly error messages
- Automatic UI state reset on error

### 5. State Management
- Signals for reactive state (search word, filter mode)
- Component-level state for current page/folder
- No global state management needed
- Clean state reset on folder changes

---

## Testing Checklist

### Basic Operations
- [ ] Load inbox → Should use `paginateBySearch` with empty search
- [ ] Search emails → Should use `paginateBySearch` with keyword
- [ ] Apply filters → Should use `paginateByFilter`
- [ ] Change sorting → Should maintain current mode
- [ ] Navigate pages → Should maintain current mode

### Compose/Draft Operations
- [ ] Save draft → Should call `/draft/makeDraft`
- [ ] Send email → Should call `/draft/makeDraft` then `/mail/sendEmail`
- [ ] Edit draft → Should call `/draft/editDraft`
- [ ] Delete draft → Should call `/draft/deleteDraft`
- [ ] Attach files → Should send as multipart form data

### Trash Operations
- [ ] Move to trash → Should call `/trash/moveToTrash`
- [ ] Restore from trash → Should call `/trash/restoreFromTrash`
- [ ] Permanent delete → Should call `/mail/deleteEmail`

### Authentication
- [ ] Register → Should call `/user/register`
- [ ] Login → Should call `/user/login` and store user data
- [ ] Logout → Should clear user data

### Console Logging
- [ ] All operations logged with emojis
- [ ] Request parameters visible
- [ ] Response data visible
- [ ] Error messages visible

---

## Future Enhancements

### Potential Improvements
1. Add attachment download functionality
2. Implement email detail endpoint (GET `/mail/detail/{mailId}`)
3. Add batch operations (delete multiple, move multiple)
4. Implement real-time updates (WebSocket)
5. Add email threading/conversations
6. Implement advanced search (multiple criteria)
7. Add email templates
8. Implement contact auto-complete in compose

### Backend Endpoint Suggestions
- `GET /mail/detail/{mailId}` - Get single email by ID
- `POST /mail/batchDelete` - Delete multiple emails
- `POST /mail/batchMove` - Move multiple emails
- `GET /mail/thread/{threadId}` - Get email thread
- `GET /attachment/download/{attachmentId}` - Download attachment

---

## Summary

The frontend is now fully integrated with the backend with the following characteristics:

✅ **No frontend business logic** - All operations delegated to backend
✅ **Smart endpoint selection** - Automatically chooses search vs filter endpoint
✅ **Comprehensive logging** - All operations logged to console
✅ **Type-safe** - TypeScript interfaces match backend DTOs
✅ **Error handling** - Graceful error handling with user feedback
✅ **Folder-aware** - Type parameter correctly passed based on current folder
✅ **Pagination support** - Full pagination without frontend logic
✅ **Filter support** - Multiple filter criteria supported
✅ **Search support** - Keyword search integrated
✅ **File uploads** - Multipart form data for attachments
✅ **Authentication** - Login and registration integrated

All endpoints are being called with the correct syntax, required parameters, and all responses are logged to the console for debugging and verification.
