# Todo Management System

A comprehensive todo management application built with Next.js 14, TypeScript, and PostgreSQL. This system supports user management, todo assignments, file attachments, and real-time notifications.

## Features

### User Management
- **User Registration & Authentication**: JWT-based authentication with secure password hashing
- **Profile Management**: Users can update their profile information and upload avatars
- **Role-based Access Control**: Admin and regular user roles with different permissions
- **User Status Management**: Admins can enable/disable user accounts

### Todo Management
- **Full CRUD Operations**: Create, read, update, and delete todos
- **Todo Assignment**: Assign todos to yourself or other users
- **Priority & Status Tracking**: Set priority levels (low, medium, high) and status (pending, in_progress, completed)
- **Due Date Management**: Set and track due dates for todos
- **File Attachments**: Upload and manage file attachments for todos
- **Drag & Drop**: Reorder todos with intuitive drag-and-drop functionality
- **Filtering**: Filter todos by "All", "Assigned to Me", or "Created by Me"

### File Management
- **File Upload**: Upload files when creating or editing todos
- **File Storage**: Secure file storage with proper access controls
- **File Management Page**: Dedicated page to view and manage all uploaded files
- **File Download**: Download files directly from the interface

### Notifications
- **Real-time Notifications**: Get notified when assigned new todos
- **Notification Management**: Mark notifications as read/unread
- **Dashboard Integration**: View notifications directly on the dashboard

### Admin Features
- **User Management**: View and manage all users in the system
- **System Overview**: Dashboard with comprehensive system statistics
- **User Status Control**: Enable or disable user accounts
- **Global Todo View**: View and manage all todos across the system

## Technology Stack

### Frontend
- **Next.js 14** with App Router
- **TypeScript** for type safety
- **Tailwind CSS** for styling
- **shadcn/ui** for UI components
- **React Hook Form** for form management
- **@dnd-kit** for drag-and-drop functionality
- **Lucide React** for icons

### Backend
- **Next.js API Routes** for backend functionality
- **PostgreSQL** as the primary database
- **JWT** for authentication
- **bcryptjs** for password hashing
- **Multer** for file uploads

### Database Schema
- **Users Table**: User information, roles, and status
- **Todos Table**: Todo details with assignments and attachments
- **Files Table**: File metadata and relationships
- **Notifications Table**: User notifications and read status

## Getting Started

### Prerequisites
- Node.js 18+ 
- PostgreSQL database
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd demo-todo-main
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env.local` file in the root directory:
   ```env
   DATABASE_URL=postgresql://username:password@localhost:5432/todo_db
   JWT_SECRET=your-secret-key
   NODE_ENV=development
   ```

4. **Set up the database**
   - Create a PostgreSQL database named `todo_db`
   - The application will automatically create tables on first run

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Access the application**
   Open [http://localhost:3000](http://localhost:3000) in your browser

### Default Admin Account
- **Email**: admin@todoapp.com
- **Password**: admin123

## Project Structure

```
├── app/                    # Next.js App Router pages
│   ├── admin/             # Admin-specific pages
│   ├── api/               # API routes
│   ├── auth/              # Authentication pages
│   └── dashboard/         # User dashboard pages
├── components/            # Reusable UI components
│   └── ui/               # shadcn/ui components
├── lib/                  # Utility functions and configurations
├── hooks/                # Custom React hooks
└── public/               # Static assets
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Todos
- `GET /api/todos` - Get todos (with filtering)
- `POST /api/todos` - Create new todo
- `GET /api/todos/[id]` - Get specific todo
- `PUT /api/todos/[id]` - Update todo
- `DELETE /api/todos/[id]` - Delete todo

### Files
- `GET /api/files` - Get all files

### Notifications
- `GET /api/notifications` - Get user notifications
- `PUT /api/notifications` - Mark notification as read

### Admin
- `GET /api/admin/users` - Get all users (admin only)
- `PUT /api/admin/users` - Update user status (admin only)

### Profile
- `GET /api/profile` - Get user profile
- `PUT /api/profile` - Update user profile

## Key Features Implementation

### Drag and Drop
The application uses `@dnd-kit` for drag-and-drop functionality:
- Todos can be reordered by dragging
- Visual feedback during drag operations
- Keyboard accessibility support

### File Management
- Files are stored in the `public/uploads` directory
- File metadata is stored in the database
- Access control ensures users only see files they have permission to access

### Notifications
- Real-time notifications for todo assignments
- Notification status tracking (read/unread)
- Dashboard integration for easy access

### Security
- JWT-based authentication
- Password hashing with bcryptjs
- Role-based access control
- Input validation and sanitization

## Development

### Running Tests
```bash
npm run test
```

### Building for Production
```bash
npm run build
npm start
```

### Linting
```bash
npm run lint
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please open an issue in the repository.