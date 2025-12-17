# Quick Start Guide - Email Application

## Prerequisites
- Node.js and npm installed
- Angular CLI installed (`npm install -g @angular/cli`)
- Java 17+ and Maven installed
- Backend server running on `http://localhost:8081`

## Backend Setup (Mail folder)
The backend is **already working** - DO NOT MODIFY IT!

1. Navigate to the Mail directory:
   ```bash
   cd Mail
   ```

2. Start the backend server:
   ```bash
   mvn spring-boot:run
   ```
   
   Or if you have the JAR file:
   ```bash
   java -jar target/lab4_mail-0.0.1-SNAPSHOT.jar
   ```

3. Verify backend is running: `http://localhost:8081`

## Frontend Setup (frontend folder)

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   ng serve
   ```

4. Open browser: `http://localhost:4200`

## Testing the Integration

### 1. Check Console Logs
Open Browser DevTools (F12) → Console tab

You should see logs like:
- 📧 Calling paginateBySearch - Folder: inbox, Page: 1
- ✅ paginateBySearch Response: {...}
- All backend responses logged

### 2. Test Search Feature
1. Navigate to inbox
2. Type in search box
3. Check console - should see `paginateBySearch` called with search word
4. Results should update automatically

### 3. Test Filter Feature
1. Click "Show Filters" button
2. Fill in filter criteria (sender, priority, etc.)
3. Click "Apply Filters"
4. Check console - should see `paginateByFilter` called
5. Results should show filtered emails

### 4. Test Compose/Draft
1. Click "Compose" button
2. Fill in email details
3. Click "Save Draft" - check console for draft creation
4. Or click "Send" - check console for draft creation + send

### 5. Test Trash Operations
1. Hover over any email
2. Click trash icon (🗑️)
3. Check console - should see `moveToTrash` called
4. Navigate to trash folder
5. Click restore icon (♻️)
6. Check console - should see `restoreFromTrash` called

## Default Behavior

### On Page Load
- Calls `paginateBySearch` with empty search string
- Displays all emails sorted by date (descending)
- Console logs all data

### When Searching
- Calls `paginateBySearch` with search keyword
- Backend handles the search logic
- Frontend just displays results

### When Filtering
- Calls `paginateByFilter` with filter criteria
- Backend handles the filtering logic
- Frontend just displays results

### Folder Types
The `type` parameter determines which emails to load:
- `inbox` - Received emails
- `sent` - Sent emails
- `draft` - Draft emails
- `trash` - Deleted emails

## Endpoint Summary

### Display Endpoints (Primary)
- **Default:** POST `/display/paginateBySearch/{userId}?type={type}&word=&page={page}`
- **With Search:** POST `/display/paginateBySearch/{userId}?type={type}&word={keyword}&page={page}`
- **With Filters:** POST `/display/paginateByFilter/{userId}?type={type}&page={page}`

### Draft Endpoints
- POST `/draft/makeDraft/{userId}` - Save new draft
- POST `/draft/editDraft/{userId}?id={draftId}` - Update draft
- DELETE `/draft/deleteDraft/{userId}` - Delete draft

### Mail Endpoints
- POST `/mail/sendEmail/{userId}` - Send email (draft ID in body)
- DELETE `/mail/deleteEmail/{userId}` - Permanently delete email

### Trash Endpoints
- POST `/trash/moveToTrash/{userId}` - Soft delete
- POST `/trash/restoreFromTrash/{userId}` - Restore email

### Auth Endpoints
- POST `/user/register` - Create account
- POST `/user/login` - Authenticate

## Troubleshooting

### Backend Not Running
**Error:** `HttpErrorResponse` with `ERR_CONNECTION_REFUSED`
**Solution:** Start the backend server first

### CORS Issues
**Error:** CORS policy blocking requests
**Solution:** Backend already configured with `@CrossOrigin(origins = "http://localhost:4200")`

### No Data Showing
**Check:**
1. Backend is running
2. Console shows successful API calls
3. Backend has data in database
4. User ID is correct (currently hardcoded to 1)

### TypeScript Errors
**Solution:** Run `npm install` to ensure all dependencies are installed

### Search Not Working
**Check:**
1. Console shows `paginateBySearch` being called
2. Search word parameter is being sent
3. Backend returns results

### Filters Not Working
**Check:**
1. Console shows `paginateByFilter` being called
2. Filter criteria is being sent in request body
3. Click "Apply Filters" button after filling criteria

## Important Notes

- **User ID:** Currently hardcoded to `1` in components
- **No Frontend Logic:** All pagination, filtering, sorting done by backend
- **Console Logging:** All API calls logged for debugging
- **Type Parameter:** Automatically set based on current folder
- **Pagination:** Fully handled by backend, frontend just navigates pages

## File Structure

### Services (frontend/src/app/Services/)
- `mail.service.ts` - Email operations (paginate, search, filter, send, delete)
- `compose.service.ts` - Draft operations (create, edit, delete)
- `trash.service.ts` - Trash operations (move, restore)
- `contact.service.ts` - Contact operations
- `user.service.ts` - Authentication operations

### Components (frontend/src/app/)
- `email/list/` - Email list with search/filter
- `compose/` - Compose email dialog
- `login/` - Login page
- `register/` - Registration page
- `email/detail/` - Email detail view

### Backend Controllers (Mail/src/main/java/.../controller/)
- `DisplayController.java` - Search and filter endpoints
- `DraftController.java` - Draft management
- `MailController.java` - Email operations
- `TrashController.java` - Trash management
- `ContactController.java` - Contact management
- `UserController.java` - Authentication

## Next Steps

1. ✅ Frontend fully integrated with backend
2. ✅ All endpoints being called correctly
3. ✅ Console logging implemented
4. ✅ Search and filter working
5. ✅ No business logic in frontend

### Optional Enhancements
- Add attachment download functionality
- Implement email threading
- Add batch operations
- Real-time updates with WebSocket
- Email templates
- Contact auto-complete

## Support

For detailed integration information, see:
- **FRONTEND_BACKEND_INTEGRATION.md** - Complete integration documentation
- Backend API endpoints are documented in controller files
- Console logs show all API calls and responses

Happy coding! 🚀
