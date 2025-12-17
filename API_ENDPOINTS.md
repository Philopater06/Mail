# Backend API Endpoints Reference

**Base URL:** `http://localhost:8081`

---

## 1. Display Controller - `/display`

### 1.1 Paginate By Search (DEFAULT METHOD)
**Endpoint:** `POST /display/paginateBySearch/{userId}`

**Description:** Returns paginated emails with optional search keyword. This is the DEFAULT method used for displaying emails.

**Parameters:**
- `userId` (path) - User ID
- `type` (query) - Folder type: `inbox`, `sent`, `draft`, `trash`
- `word` (query) - Search keyword (empty string for all emails)
- `page` (query) - Page number (1-based)

**Request Body (JSON):**
```json
{
  "method": "byDate" | "byPriority",
  "sortBy": "asc" | "desc"
}
```

**Response (JSON):**
```json
{
  "mails": [
    {
      "mailId": 1,
      "subject": "Subject",
      "body": "Email body",
      "sender": {
        "userId": 3,
        "email": "user@example.com",
        "name": "User Name"
      },
      "receivers": [...],
      "isDraft": false,
      "createdDate": "2024-01-01T12:00:00",
      "priority": 2,
      "attachments": [...]
    }
  ],
  "totalPages": 5
}
```

**Example Request:**
```bash
curl -X POST "http://localhost:8081/display/paginateBySearch/1?type=inbox&word=meeting&page=1" \
  -H "Content-Type: application/json" \
  -d '{"method":"byDate","sortBy":"desc"}'
```

---

### 1.2 Paginate By Filter
**Endpoint:** `POST /display/paginateByFilter/{userId}`

**Description:** Returns paginated emails filtered by specific criteria.

**Parameters:**
- `userId` (path) - User ID
- `type` (query) - Folder type: `inbox`, `sent`, `draft`, `trash`
- `page` (query) - Page number (1-based)

**Request Body (JSON):**
```json
{
  "sender": "sender@example.com",
  "receiver": "receiver@example.com",
  "subject": "Meeting",
  "body": "Important",
  "priority": 3,
  "attachment": true,
  "createdDate": "2024-01-01",
  "sorting": {
    "method": "byPriority",
    "sortBy": "asc"
  }
}
```

**Response:** Same as paginateBySearch

**Example Request:**
```bash
curl -X POST "http://localhost:8081/display/paginateByFilter/1?type=inbox&page=1" \
  -H "Content-Type: application/json" \
  -d '{"priority":3,"attachment":true,"sorting":{"method":"byPriority","sortBy":"desc"}}'
```

---

## 2. Draft Controller - `/draft`

### 2.1 Make Draft
**Endpoint:** `POST /draft/makeDraft/{userId}`

**Description:** Create a new draft email with optional attachments.

**Content-Type:** `multipart/form-data`

**Parameters:**
- `userId` (path) - User ID

**Form Parts:**
- `draft` (JSON blob):
  ```json
  {
    "subject": "Email subject",
    "body": "Email body",
    "receiverEmails": ["receiver@example.com"],
    "priority": 2,
    "isDraft": true
  }
  ```
- `files` (optional) - Array of file uploads

**Response:** Success message or error

**Example Request (curl):**
```bash
curl -X POST "http://localhost:8081/draft/makeDraft/1" \
  -F 'draft={"subject":"Test","body":"Test body","receiverEmails":["test@example.com"],"priority":1,"isDraft":true};type=application/json' \
  -F 'files=@document.pdf'
```

---

### 2.2 Edit Draft
**Endpoint:** `POST /draft/editDraft/{userId}`

**Description:** Update an existing draft email.

**Content-Type:** `multipart/form-data`

**Parameters:**
- `userId` (path) - User ID
- `id` (query) - Draft mail ID

**Form Parts:** Same as makeDraft

**Response:** Success message or error

---

### 2.3 Delete Draft
**Endpoint:** `DELETE /draft/deleteDraft/{userId}`

**Description:** Delete a draft email.

**Parameters:**
- `userId` (path) - User ID

**Request Body:** Draft ID (Long) as plain number

**Response:** Success message

**Example Request:**
```bash
curl -X DELETE "http://localhost:8081/draft/deleteDraft/1" \
  -H "Content-Type: application/json" \
  -d '5'
```

---

## 3. Mail Controller - `/mail`

### 3.1 Send Email
**Endpoint:** `POST /mail/sendEmail/{userId}`

**Description:** Send a draft email (converts draft to sent email).

**Parameters:**
- `userId` (path) - User ID

**Request Body:** Mail ID (Long) as plain number

**Response:** Success message or error

**Example Request:**
```bash
curl -X POST "http://localhost:8081/mail/sendEmail/1" \
  -H "Content-Type: application/json" \
  -d '5'
```

---

### 3.2 Delete Email
**Endpoint:** `DELETE /mail/deleteEmail/{userId}`

**Description:** Permanently delete an email (usually from trash).

**Parameters:**
- `userId` (path) - User ID

**Request Body:** Mail ID (Long) as plain number

**Response:** Success message

**Example Request:**
```bash
curl -X DELETE "http://localhost:8081/mail/deleteEmail/1" \
  -H "Content-Type: application/json" \
  -d '5'
```

---

### 3.3 Get All Emails
**Endpoint:** `GET /mail/{userId}`

**Description:** Get all inbox emails (not paginated).

**Parameters:**
- `userId` (path) - User ID

**Response:** Array of Mail objects

**Example Request:**
```bash
curl -X GET "http://localhost:8081/mail/1"
```

---

## 4. Trash Controller - `/trash`

### 4.1 Move To Trash
**Endpoint:** `POST /trash/moveToTrash/{userId}`

**Description:** Move an email to trash folder (soft delete).

**Parameters:**
- `userId` (path) - User ID

**Request Body:** Mail ID (Long) as plain number

**Response:** Success message

**Example Request:**
```bash
curl -X POST "http://localhost:8081/trash/moveToTrash/1" \
  -H "Content-Type: application/json" \
  -d '5'
```

---

### 4.2 Restore From Trash
**Endpoint:** `POST /trash/restoreFromTrash/{userId}`

**Description:** Restore an email from trash to its original folder.

**Parameters:**
- `userId` (path) - User ID

**Request Body:** Mail ID (Long) as plain number

**Response:** Success message

**Example Request:**
```bash
curl -X POST "http://localhost:8081/trash/restoreFromTrash/1" \
  -H "Content-Type: application/json" \
  -d '5'
```

---

## 5. Contact Controller - `/contacts`

### 5.1 Add Contact
**Endpoint:** `POST /contacts/add`

**Parameters:**
- `userId` (query) - User ID

**Request Body (JSON):**
```json
{
  "name": "John Doe",
  "email": "john@example.com"
}
```

**Response:** Created contact object

---

### 5.2 Get Contacts
**Endpoint:** `GET /contacts/list`

**Parameters:**
- `userId` (query) - User ID

**Response:** Array of Contact objects

**Example Request:**
```bash
curl -X GET "http://localhost:8081/contacts/list?userId=1"
```

---

### 5.3 Update Contact
**Endpoint:** `PUT /contacts/update/{id}`

**Parameters:**
- `id` (path) - Contact ID

**Request Body (JSON):**
```json
{
  "name": "John Smith",
  "email": "john.smith@example.com"
}
```

**Response:** Updated contact object

---

### 5.4 Delete Contact
**Endpoint:** `DELETE /contacts/delete/{id}`

**Parameters:**
- `id` (path) - Contact ID

**Response:** Success message (text)

---

### 5.5 Search Contacts
**Endpoint:** `GET /contacts/search`

**Parameters:**
- `userId` (query) - User ID
- `query` (query) - Search term

**Response:** Array of matching Contact objects

**Example Request:**
```bash
curl -X GET "http://localhost:8081/contacts/search?userId=1&query=john"
```

---

## 6. User Controller - `/user`

### 6.1 Register
**Endpoint:** `POST /user/register`

**Request Body (JSON):**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:** Created user object or error message

---

### 6.2 Login
**Endpoint:** `POST /user/login`

**Request Body (JSON):**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:** User object with userId, email, name

---

### 6.3 Delete User
**Endpoint:** `DELETE /user/deleteUser`

**Request Body:** User ID (Long) as plain number

**Response:** Success message (text)

---

### 6.4 Get All Users
**Endpoint:** `GET /user/getAll`

**Response:** Array of User objects

---

## Data Models

### Mail
```typescript
{
  mailId: number;
  subject: string;
  body: string;
  sender: User;
  receivers: User[];
  isDraft: boolean;
  createdDate: string;
  priority: number;  // 1=Low, 2=Normal, 3=High, 4=Urgent
  attachments?: any[];
}
```

### User
```typescript
{
  userId: number;
  email: string;
  name: string;
}
```

### Contact
```typescript
{
  contactId: number;
  name: string;
  email: string;
}
```

### PaginatedDto
```typescript
{
  mails: Mail[];
  totalPages: number;
}
```

### SortStrategyDto
```typescript
{
  method: 'byDate' | 'byPriority';
  sortBy: 'asc' | 'desc';
}
```

### MailFilterDto
```typescript
{
  sender?: string;
  receiver?: string;
  subject?: string;
  body?: string;
  priority?: number;
  attachment?: boolean;
  createdDate?: string;
  sorting: SortStrategyDto;
}
```

---

## Common Response Codes

- `200 OK` - Successful operation
- `201 Created` - Resource created successfully
- `400 Bad Request` - Invalid request data
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

---

## CORS Configuration

All endpoints are configured to accept requests from:
```
http://localhost:4200
```

---

## Notes

1. **User ID:** Most endpoints require a userId - currently hardcoded to `1` in frontend
2. **Pagination:** Pages are 1-based (first page = 1)
3. **File Uploads:** Use `multipart/form-data` for draft endpoints with attachments
4. **ID in Body:** Delete/Send operations send ID as plain number in body
5. **Type Parameter:** Must be one of: `inbox`, `sent`, `draft`, `trash`

---

## Testing with Postman

Import these endpoints into Postman for testing:

**Base URL Variable:** `{{baseUrl}}` = `http://localhost:8081`
**User ID Variable:** `{{userId}}` = `1`

Example collection structure:
```
Email API
├── Display
│   ├── Paginate By Search
│   └── Paginate By Filter
├── Draft
│   ├── Make Draft
│   ├── Edit Draft
│   └── Delete Draft
├── Mail
│   ├── Send Email
│   ├── Delete Email
│   └── Get All
├── Trash
│   ├── Move To Trash
│   └── Restore From Trash
├── Contacts
│   └── (CRUD operations)
└── User
    └── (Auth operations)
```
