# Email Client Application Blueprint

## Overview

This document outlines the plan for developing a modern, feature-rich email client using Angular. The application will provide a seamless and intuitive user experience for managing emails, including composing, drafting, searching, and filtering.

## Implemented Features

### Initial Version

*   **Core Structure:** A basic application shell with a header, sidebar, and content area.
*   **Component-Based Architecture:** The application is built using standalone components for modularity and maintainability.
*   **Email Display:** A simple list of emails and a detail view to read individual emails.
*   **Mock Data:** The application uses a mock email service to simulate email data.

## Current Plan: Phase 1 - Compose and Draft Functionality

### 1. Create a `Compose` Component

*   Generate a new standalone component named `Compose`.
*   This component will serve as the email composition pop-up.
*   It will include form fields for "To", "Subject", and "Body".
*   It will have buttons for "Send", "Attach", and "Close".

### 2. Implement Compose Button Functionality

*   Create a service to manage the state of the compose window (e.g., `ComposeService`).
*   Modify the sidebar component to use this service to open the `Compose` component as a pop-up.

### 3. Create a "Drafts" Page

*   Add a "Drafts" navigation item to the sidebar.
*   Create a new route for `/drafts`.
*   Generate a `Drafts` component to display a list of draft emails.

### 4. Implement Draft Saving Logic

*   In the `Compose` component, detect when a user has entered data into any field.
*   If the compose window is closed without sending, save the email content as a draft.
*   Update the `EmailService` to include a `drafts` signal and methods for managing drafts.

### 5. Display Drafts

*   The `Drafts` component will subscribe to the `EmailService` to display the list of drafts.
*   Clicking on a draft will open the `Compose` window populated with the draft's content.
