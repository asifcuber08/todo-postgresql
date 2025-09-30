# System Architecture

## Overview
The Todo Management System is built using a modern web architecture with Next.js 14, PostgreSQL, and TypeScript.

## Architecture Diagram

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Database      │
│   (Next.js)     │    │   (API Routes)  │    │   (PostgreSQL)  │
├─────────────────┤    ├─────────────────┤    ├─────────────────┤
│ • React 18      │    │ • JWT Auth      │    │ • Users Table   │
│ • TypeScript    │    │ • File Upload   │    │ • Todos Table   │
│ • Tailwind CSS  │    │ • Validation    │    │ • Files Table   │
│ • shadcn/ui     │    │ • Middleware    │    │ • Notifications │
│ • Drag & Drop   │    │ • Error Handling│    │   Table         │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌─────────────────┐
                    │   File Storage  │
                    │   (Local/Cloud) │
                    └─────────────────┘
```

## Component Structure

### Frontend Components
```
app/
├── dashboard/           # User dashboard pages
│   ├── page.tsx        # Main dashboard
│   ├── todos/          # Todo management
│   ├── files/          # File management
│   └── profile/        # User profile
├── admin/              # Admin pages
│   ├── page.tsx        # Admin dashboard
│   └── users/          # User management
├── auth/               # Authentication
│   ├── login/          # Login page
│   └── register/       # Registration page
└── api/                # API routes
    ├── auth/           # Authentication endpoints
    ├── todos/          # Todo CRUD operations
    ├── files/          # File management
    ├── notifications/  # Notification system
    ├── profile/        # User profile
    └── admin/          # Admin operations
```

### Database Schema
```
Users Table:
- id (Primary Key)
- email (Unique)
- password (Hashed)
- name
- role (user/admin)
- avatar
- status (active/disabled)
- created_at
- updated_at

Todos Table:
- id (Primary Key)
- title
- description
- status (pending/in_progress/completed)
- priority (low/medium/high)
- due_date
- created_by (Foreign Key → Users)
- assigned_to (Foreign Key → Users)
- attachments (Array of file paths)
- created_at
- updated_at

Files Table:
- id (Primary Key)
- filename
- original_name
- file_path
- file_size
- mime_type
- todo_id (Foreign Key → Todos)
- uploaded_by (Foreign Key → Users)
- created_at

Notifications Table:
- id (Primary Key)
- user_id (Foreign Key → Users)
- todo_id (Foreign Key → Todos)
- type
- message
- read (Boolean)
- created_at
```

## Security Features

### Authentication & Authorization
- JWT-based authentication
- Password hashing with bcryptjs
- Role-based access control (Admin/User)
- Session management with secure cookies

### Data Protection
- Input validation and sanitization
- SQL injection prevention with parameterized queries
- File upload security with type validation
- Access control for file downloads

### API Security
- Middleware for authentication
- Admin-only endpoints protection
- Request validation
- Error handling without sensitive data exposure

## Key Features Implementation

### Drag & Drop
- Uses @dnd-kit library
- Supports keyboard navigation
- Visual feedback during drag operations
- Maintains todo order in state

### File Management
- Local file storage in public/uploads
- File metadata stored in database
- Access control based on user permissions
- Support for multiple file types

### Notifications
- Real-time notification creation
- Mark as read/unread functionality
- Dashboard integration
- Notification history

### Admin Features
- User management interface
- System statistics dashboard
- User status control
- Global todo management

## Performance Considerations

### Frontend
- Server-side rendering with Next.js
- Component-based architecture
- Efficient state management
- Optimized bundle size

### Backend
- Database connection pooling
- Efficient SQL queries with proper indexing
- File upload optimization
- Caching strategies

### Database
- Proper indexing on frequently queried columns
- Foreign key relationships for data integrity
- Transaction support for data consistency

## Deployment Architecture

### Development
- Local PostgreSQL database
- Next.js development server
- File storage in local filesystem

### Production
- PostgreSQL database (managed service recommended)
- Next.js production build
- File storage (local or cloud storage)
- Environment variable configuration
- SSL/TLS encryption

## Scalability Considerations

### Horizontal Scaling
- Stateless API design
- Database connection pooling
- File storage separation
- Load balancer ready

### Vertical Scaling
- Database query optimization
- Caching implementation
- CDN for static assets
- Database indexing strategy

## Monitoring & Logging

### Application Monitoring
- Error tracking and logging
- Performance monitoring
- User activity tracking
- Database query monitoring

### Security Monitoring
- Authentication attempts
- File upload monitoring
- Admin action logging
- Error rate tracking
