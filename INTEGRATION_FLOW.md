# Integration Flow Diagram

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND (Angular)                       │
│                     http://localhost:4200                        │
└─────────────────────────────────────────────────────────────────┘
                                 │
                                 │ HTTP Requests
                                 │ (All with console logging)
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                      BACKEND (Spring Boot)                       │
│                     http://localhost:8081                        │
│                                                                   │
│  Controllers:                                                     │
│  - DisplayController  (/display)   ← Search & Filter            │
│  - DraftController    (/draft)     ← Draft Management           │
│  - MailController     (/mail)      ← Email Operations           │
│  - TrashController    (/trash)     ← Trash Management           │
│  - ContactController  (/contacts)  ← Contact Management         │
│  - UserController     (/user)      ← Authentication             │
└─────────────────────────────────────────────────────────────────┘
```

---

## Request Flow - Default Load

```
User Opens Inbox
      │
      ▼
┌──────────────────┐
│ ListComponent    │
│  ngOnInit()      │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ loadEmails()     │
│ isFilterMode?    │
│ → NO (default)   │
└────────┬─────────┘
         │
         ▼
┌───────────────────────────────────────────┐
│ MailService.paginateBySearch()            │
│   userId: 1                               │
│   folderType: "inbox"                     │
│   searchWord: ""                          │
│   sorting: {method:"byDate",sortBy:"desc"}│
│   page: 1                                 │
└────────┬──────────────────────────────────┘
         │
         │ 📧 Console: "Calling paginateBySearch..."
         │
         ▼
┌────────────────────────────────────────────┐
│ POST /display/paginateBySearch/1           │
│   ?type=inbox&word=&page=1                 │
│ Body: {method:"byDate",sortBy:"desc"}      │
└────────┬───────────────────────────────────┘
         │
         ▼
┌────────────────────────────────────────────┐
│ Backend: DisplayController                 │
│   1. Fetch emails for user                 │
│   2. Filter by type (inbox)                │
│   3. Search by word (all if empty)         │
│   4. Sort by date descending               │
│   5. Paginate (page 1)                     │
└────────┬───────────────────────────────────┘
         │
         ▼
┌────────────────────────────────────────────┐
│ Response: PaginatedDto                     │
│ {                                          │
│   mails: [Mail1, Mail2, ...],              │
│   totalPages: 5                            │
│ }                                          │
└────────┬───────────────────────────────────┘
         │
         │ ✅ Console: "Response: {...}"
         │
         ▼
┌────────────────────────────────────────────┐
│ ListComponent                              │
│   emailList = response.mails               │
│   totalPages = response.totalPages         │
│   Display emails in UI                     │
└────────────────────────────────────────────┘
```

---

## Request Flow - Search

```
User Types "meeting" in Search Box
      │
      ▼
┌──────────────────┐
│ onSearch()       │
│ searchWord.set   │
│ ("meeting")      │
│ isFilterMode=NO  │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ loadEmails()     │
│ isFilterMode?    │
│ → NO (search)    │
└────────┬─────────┘
         │
         ▼
┌───────────────────────────────────────────┐
│ MailService.paginateBySearch()            │
│   userId: 1                               │
│   folderType: "inbox"                     │
│   searchWord: "meeting"                   │
│   sorting: {method:"byDate",sortBy:"desc"}│
│   page: 1                                 │
└────────┬──────────────────────────────────┘
         │
         │ 📧 Console: "Search: meeting"
         │
         ▼
┌────────────────────────────────────────────┐
│ POST /display/paginateBySearch/1           │
│   ?type=inbox&word=meeting&page=1          │
│ Body: {method:"byDate",sortBy:"desc"}      │
└────────┬───────────────────────────────────┘
         │
         ▼
┌────────────────────────────────────────────┐
│ Backend: Search emails containing "meeting"│
│   → Returns matching emails only           │
└────────┬───────────────────────────────────┘
         │
         ▼
┌────────────────────────────────────────────┐
│ Frontend displays filtered results         │
└────────────────────────────────────────────┘
```

---

## Request Flow - Filter

```
User Applies Filters (Priority=3, HasAttachment=true)
      │
      ▼
┌──────────────────┐
│ applyFilters()   │
│ isFilterMode=YES │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ loadEmails()     │
│ isFilterMode?    │
│ → YES            │
└────────┬─────────┘
         │
         ▼
┌────────────────────────────────────────────┐
│ MailService.paginateByFilter()             │
│   userId: 1                                │
│   folderType: "inbox"                      │
│   filters: {                               │
│     priority: 3,                           │
│     attachment: true,                      │
│     sorting: {method:"byDate",sortBy:"desc"}│
│   }                                        │
│   page: 1                                  │
└────────┬───────────────────────────────────┘
         │
         │ 🔍 Console: "Calling paginateByFilter..."
         │
         ▼
┌────────────────────────────────────────────┐
│ POST /display/paginateByFilter/1           │
│   ?type=inbox&page=1                       │
│ Body: {                                    │
│   priority: 3,                             │
│   attachment: true,                        │
│   sorting: {...}                           │
│ }                                          │
└────────┬───────────────────────────────────┘
         │
         ▼
┌────────────────────────────────────────────┐
│ Backend: Apply filters                     │
│   1. Priority = 3                          │
│   2. Has attachment = true                 │
│   3. Sort by date descending               │
│   4. Paginate                              │
└────────┬───────────────────────────────────┘
         │
         ▼
┌────────────────────────────────────────────┐
│ Frontend displays filtered results         │
│ Shows "Filtered" badge                     │
└────────────────────────────────────────────┘
```

---

## Request Flow - Compose & Send

```
User Composes Email
      │
      ▼
┌──────────────────┐
│ Fill form:       │
│ - To: john@...   │
│ - Subject: Hi    │
│ - Body: Hello    │
│ - Priority: 2    │
│ - Files: [doc]   │
└────────┬─────────┘
         │
         ├──── User clicks "Save Draft" ────┐
         │                                   │
         │                                   ▼
         │                          ┌────────────────┐
         │                          │ saveDraft()    │
         │                          └────────┬───────┘
         │                                   │
         │                                   ▼
         │                          ┌────────────────────────────┐
         │                          │ ComposeService.saveDraft() │
         │                          │ - FormData with JSON       │
         │                          │ - Attached files           │
         │                          └────────┬───────────────────┘
         │                                   │
         │                                   │ 💾 Console: "Saving draft..."
         │                                   │
         │                                   ▼
         │                          ┌────────────────────────────┐
         │                          │ POST /draft/makeDraft/1    │
         │                          │ Content-Type: multipart    │
         │                          └────────┬───────────────────┘
         │                                   │
         │                                   ▼
         │                          ┌────────────────────────────┐
         │                          │ Backend saves draft        │
         │                          └────────┬───────────────────┘
         │                                   │
         │                                   ▼
         │                          ┌────────────────────────────┐
         │                          │ Draft saved ✅             │
         │                          │ Close compose window       │
         │                          └────────────────────────────┘
         │
         └──── User clicks "Send" ──────────┐
                                             │
                                             ▼
                                    ┌────────────────┐
                                    │ sendEmail()    │
                                    └────────┬───────┘
                                             │
                                             ▼
                                    ┌──────────────────────────────┐
                                    │ 1. saveDraft() first         │
                                    │ 2. Get mailId from response  │
                                    └────────┬─────────────────────┘
                                             │
                                             │ 💾 Console: "Saving draft for send..."
                                             │
                                             ▼
                                    ┌──────────────────────────────┐
                                    │ POST /draft/makeDraft/1      │
                                    └────────┬─────────────────────┘
                                             │
                                             ▼
                                    ┌──────────────────────────────┐
                                    │ Response: { mailId: 123 }    │
                                    └────────┬─────────────────────┘
                                             │
                                             ▼
                                    ┌──────────────────────────────┐
                                    │ MailService.sendEmail()      │
                                    │ mailId: 123                  │
                                    └────────┬─────────────────────┘
                                             │
                                             │ 📤 Console: "Sending email..."
                                             │
                                             ▼
                                    ┌──────────────────────────────┐
                                    │ POST /mail/sendEmail/1       │
                                    │ Body: 123                    │
                                    └────────┬─────────────────────┘
                                             │
                                             ▼
                                    ┌──────────────────────────────┐
                                    │ Backend converts draft to    │
                                    │ sent email                   │
                                    └────────┬─────────────────────┘
                                             │
                                             ▼
                                    ┌──────────────────────────────┐
                                    │ Email sent ✅                │
                                    │ Close compose window         │
                                    └──────────────────────────────┘
```

---

## Request Flow - Trash Operations

```
User Deletes Email (ID: 42)
      │
      ├──── From Inbox/Sent/Draft ────┐
      │                                │
      │                                ▼
      │                       ┌─────────────────┐
      │                       │ moveToTrash(42) │
      │                       └────────┬────────┘
      │                                │
      │                                │ 🗑️ Console: "Moving to trash..."
      │                                │
      │                                ▼
      │                       ┌─────────────────────────┐
      │                       │ POST /trash/moveToTrash/1│
      │                       │ Body: 42                │
      │                       └────────┬────────────────┘
      │                                │
      │                                ▼
      │                       ┌─────────────────────────┐
      │                       │ Email moved to trash    │
      │                       │ Reload list             │
      │                       └─────────────────────────┘
      │
      └──── From Trash (Restore) ─────┐
      │                                │
      │                                ▼
      │                       ┌──────────────────────┐
      │                       │ restoreFromTrash(42) │
      │                       └────────┬─────────────┘
      │                                │
      │                                │ ♻️ Console: "Restoring..."
      │                                │
      │                                ▼
      │                       ┌────────────────────────────┐
      │                       │ POST /trash/restoreFromTrash/1│
      │                       │ Body: 42                   │
      │                       └────────┬───────────────────┘
      │                                │
      │                                ▼
      │                       ┌────────────────────────────┐
      │                       │ Email restored to original │
      │                       │ folder. Reload list        │
      │                       └────────────────────────────┘
      │
      └──── From Trash (Permanent) ───┐
                                       │
                                       ▼
                              ┌─────────────────┐
                              │ deleteEmail(42) │
                              └────────┬────────┘
                                       │
                                       │ 🗑️ Console: "Permanently deleting..."
                                       │
                                       ▼
                              ┌─────────────────────────┐
                              │ DELETE /mail/deleteEmail/1│
                              │ Body: 42                │
                              └────────┬────────────────┘
                                       │
                                       ▼
                              ┌─────────────────────────┐
                              │ Email deleted forever   │
                              │ Reload list             │
                              └─────────────────────────┘
```

---

## Data Flow - Complete Cycle

```
┌─────────────┐
│   Browser   │
│  (Angular)  │
└──────┬──────┘
       │
       │ 1. User Action (click, type, submit)
       │
       ▼
┌──────────────────┐
│   Component      │ ← UI State (signals, variables)
│  (list, compose) │ ← Form data
└──────┬───────────┘
       │
       │ 2. Call service method
       │
       ▼
┌──────────────────┐
│    Service       │ ← Build request
│  (mail, compose) │ ← Add headers
└──────┬───────────┘
       │
       │ 3. HTTP Request
       │    📧 Console log
       │
       ▼
┌──────────────────────────────────────┐
│        Backend API                   │
│  (Spring Boot Controllers)           │
│                                      │
│  1. Receive request                  │
│  2. Validate data                    │
│  3. Apply business logic             │
│     - Filter                         │
│     - Sort                           │
│     - Paginate                       │
│     - Save                           │
│     - Delete                         │
│  4. Query database                   │
│  5. Build response                   │
└──────┬───────────────────────────────┘
       │
       │ 4. HTTP Response
       │    ✅ Console log
       │
       ▼
┌──────────────────┐
│    Service       │ ← Parse response
│  (mail, compose) │ ← Log to console
└──────┬───────────┘
       │
       │ 5. Return Observable
       │
       ▼
┌──────────────────┐
│   Component      │ ← Update UI state
│  (list, compose) │ ← Display results
└──────┬───────────┘
       │
       │ 6. Angular renders
       │
       ▼
┌─────────────┐
│   Browser   │ ← Updated UI
│  (Display)  │ ← New data visible
└─────────────┘
```

---

## Service Layer Architecture

```
Frontend Services Layer
═══════════════════════════════════════════════════════════

┌─────────────────────┐
│    MailService      │  ← Primary email operations
│                     │
│  paginateBySearch() │──┐
│  paginateByFilter() │  │
│  sendEmail()        │  ├──→ Display & Mail Controllers
│  deleteEmail()      │  │
│  getAllInboxEmails()│──┘
└─────────────────────┘

┌─────────────────────┐
│   ComposeService    │  ← Draft operations
│                     │
│  saveDraft()        │──┐
│  editDraft()        │  ├──→ Draft Controller
│  deleteDraft()      │──┘
└─────────────────────┘

┌─────────────────────┐
│   TrashService      │  ← Trash operations
│                     │
│  moveToTrash()      │──┐
│  restoreFromTrash() │  ├──→ Trash Controller
└─────────────────────┘──┘

┌─────────────────────┐
│   ContactService    │  ← Contact operations
│                     │
│  addContact()       │──┐
│  getContacts()      │  │
│  updateContact()    │  ├──→ Contact Controller
│  deleteContact()    │  │
│  searchContacts()   │──┘
└─────────────────────┘

┌─────────────────────┐
│   UserService       │  ← Authentication
│                     │
│  register()         │──┐
│  login()            │  ├──→ User Controller
│  deleteUser()       │  │
│  getAllUsers()      │──┘
└─────────────────────┘

         │
         │ All services use HttpClient
         │ All services log to console
         │
         ▼

┌─────────────────────────────────────┐
│       HttpClient (Angular)          │
│  - Handles HTTP communication       │
│  - Converts to/from JSON            │
│  - Returns Observables              │
└─────────────────────────────────────┘
```

---

## Console Logging Pattern

```
Every API Call Logs:

📧 REQUEST
   ├── Endpoint name
   ├── Parameters
   └── Body data

✅ RESPONSE (Success)
   ├── Data returned
   ├── Count/Summary
   └── Additional info

❌ ERROR (Failure)
   ├── Error message
   ├── Status code
   └── Details

Example Console Output:
═══════════════════════════════════════

📧 Calling paginateBySearch - Folder: inbox, Page: 1, Search: "meeting"
✅ paginateBySearch Response: Object
   - Returned 5 emails
   - Total Pages: 1
   Mails: (5) [{...}, {...}, {...}, {...}, {...}]

🔍 Calling paginateByFilter - Folder: inbox, Page: 1
   Filters: {priority: 3, attachment: true, sorting: {...}}
✅ paginateByFilter Response: Object
   - Returned 2 filtered emails
   - Total Pages: 1

💾 Calling makeDraft - UserId: 1
   Draft Data: {receiverEmails: Array(1), subject: "Test", ...}
   Files: 1 attached
✅ makeDraft Response: {message: "Draft saved", mailId: 42}

❌ Error loading emails by search: HttpErrorResponse
   Status: 500
   Message: "Internal server error"
```

---

## Summary

This integration ensures:

✅ **Clean Architecture** - Clear separation between frontend and backend
✅ **No Business Logic** - Frontend only handles UI and API calls
✅ **Type Safety** - TypeScript interfaces match backend DTOs
✅ **Comprehensive Logging** - All operations logged to console
✅ **Smart Routing** - Correct endpoint selected based on user action
✅ **Error Handling** - Graceful error management
✅ **Scalable** - Easy to add new features

All data processing happens on the backend, frontend just displays results! 🎉
