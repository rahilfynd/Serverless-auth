# Boltic Workflow Management System

A React-based application for managing workflow integrations with partner and admin dashboards.

## Features

### Authentication
- Login with email and password
- Role-based access control (Partner/Admin)
- Secure token storage using cookies
- Automatic redirection based on user role

### Partner Dashboard
- **Select Integration**: Browse and select available integrations filtered by priority
- **View Integration Details**: Detailed view of integration triggers and actions
- **Approvals**: Track approval requests and their status
- **Assigned Integrations**: Manage active integrations with submit/extend options
- **Submissions**: View submission history (approved/disapproved)
- **Extension Requests**: Request time extensions with reason

### Admin Dashboard
- **Approval Management**: Review and approve/reject partner requests
- **Filter Approvals**: Filter by status (approved, rejected, pending, all)
- **Extension Approvals**: Set custom end dates for extension requests
- **Request Details**: View integration details, requester info, and reasons

## Technology Stack

- **React 18** - Frontend framework
- **Vite** - Build tool and development server
- **Zustand** - State management
- **React Router** - Client-side routing
- **React Toastify** - Toast notifications
- **js-cookie** - Cookie management
- **date-fns** - Date manipulation
- **Tailwind CSS** - Styling (via CDN)

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Open your browser and navigate to `http://localhost:5173`

## API Integration

The application integrates with the following APIs:

### Authentication
- `POST /users` - User login

### Partner APIs
- `GET /integrations` - Get integrations by priority
- `GET /integrations?selected=true` - Get approvals
- `POST /integrations` - Select/submit/extend integrations

### Admin APIs
- `GET /admin` - Get approvals with filtering
- `POST /admin` - Approve/reject requests

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Loader.jsx
│   ├── EmptyState.jsx
│   ├── Modal.jsx
│   ├── IntegrationDetailsModal.jsx
│   ├── ExtensionModal.jsx
│   ├── DateTimePicker.jsx
│   └── ProtectedRoute.jsx
├── pages/              # Main application pages
│   ├── Login.jsx
│   ├── PartnerDashboard.jsx
│   └── AdminDashboard.jsx
├── services/           # API service layer
│   └── apiService.js
├── stores/             # Zustand state stores
│   └── authStore.js
├── App.jsx             # Main application component
└── main.jsx            # Application entry point
```

## Key Features

### State Management
- Centralized authentication state with Zustand
- Persistent storage using cookies
- Automatic token refresh and logout on 401 errors

### User Experience
- Loading states for all async operations
- Toast notifications for user feedback
- Responsive design with Tailwind CSS
- Modal dialogs for detailed views and forms

### Security
- Protected routes based on authentication status
- Role-based access control
- Secure token storage in HTTP-only cookies
- Automatic logout on unauthorized access

## Usage

1. **Login**: Enter your email and password to access the system
2. **Partner Flow**: Select integrations → Work on them → Submit for approval → Request extensions if needed
3. **Admin Flow**: Review approval requests → Approve/reject with appropriate actions → Set extension dates

The application automatically handles routing based on user roles and provides a seamless experience for both partners and administrators.