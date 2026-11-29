# BlogSpace — Full-Stack Blog Application

BlogSpace is a full-stack blog application built with **Spring Boot** and **Next.js**. It allows users to register, authenticate, create and manage their own blog posts, while keeping posts publicly readable.

The project was developed as a technical assessment with a focus on **secure authentication, server-side authorization, RESTful API design, validation, responsive UI, and clean separation between frontend and backend responsibilities**.

---

## 1. Features

### Authentication

- User registration
- User login
- JWT-based authentication
- BCrypt password hashing
- Logout
- Persistent authentication on the frontend
- Protected authenticated API endpoints
- JSON responses for authentication errors

### Blog Posts

- Public blog post listing
- Public blog post details
- Authenticated users can create posts
- Users can edit their own posts
- Users can delete their own posts
- Server-side ownership validation
- Author automatically taken from the authenticated user
- Server-generated creation and update timestamps
- Post categories

### Validation

- Required title
- Maximum title length of 200 characters
- Required content
- Category validation
- Client-side validation
- Server-side validation
- Consistent API error responses

### UI / UX

- Responsive desktop and mobile layouts
- Editorial-style blog design
- Responsive navigation
- Category browsing
- Professional login and registration pages
- Writing-focused create/edit interface
- Post detail page with author and reading-time information
- Delete confirmation modal
- Loading and error states
- Responsive mobile actions

---

## 2. Technology Stack

### Frontend

- Next.js 16
- React
- TypeScript
- Tailwind CSS
- Next.js App Router
- Browser localStorage for JWT/user session storage

### Backend

- Spring Boot 4.2
- Java 22
- Spring Web MVC
- Spring Data JPA
- Spring Security
- Jakarta Bean Validation
- JWT
- BCrypt

### Database

- MySQL 8

### Build Tools

- Maven 3.9+
- npm

---

## 3. Project Structure

```text
blog-platform/
│
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   └── java/
│   │   │       └── com/
│   │   │           └── blogapp/
│   │   │               └── backend/
│   │   │                   ├── config/
│   │   │                   ├── controller/
│   │   │                   ├── dto/
│   │   │                   ├── entity/
│   │   │                   ├── exception/
│   │   │                   ├── repository/
│   │   │                   ├── security/
│   │   │                   └── service/
│   │   └── resources/
│   │       └── application.properties
│   │
│   ├── .env
│   ├── .env.example
│   └── pom.xml
│
└── frontend/
    ├── src/
    │   ├── app/
    │   │   ├── create/
    │   │   ├── login/
    │   │   ├── posts/
    │   │   └── register/
    │   └── lib/
    │       ├── api.ts
    │       └── auth.ts
    │
    ├── .env.local
    └── package.json
```

---

# 4. Architecture

The application follows a layered architecture.

```text
Next.js Frontend
       │
       │ HTTP / REST / JSON
       ▼
Spring Boot REST API
       │
       ├── Controller
       │
       ├── Service
       │
       ├── Repository
       │
       ▼
     MySQL
```

### Backend layers

**Controller**

Handles HTTP requests, authentication information, validation, and HTTP responses.

**Service**

Contains business logic such as post ownership checks, post creation, updating, and deletion.

**Repository**

Uses Spring Data JPA to communicate with MySQL.

**Entity**

Represents database tables such as users and posts.

**DTO**

Controls the data sent between the frontend and backend without exposing database entities directly.

**Security**

Handles JWT authentication and protects authenticated endpoints.

**Exception Handler**

Provides consistent JSON error responses for validation and application errors.

---

# 5. Authentication Flow

BlogSpace uses JWT authentication.

### Registration

```text
Frontend
   │
   │ POST /api/auth/register
   ▼
Spring Boot
   │
   ├── Validate request
   ├── Hash password using BCrypt
   ├── Create user
   └── Generate JWT
   │
   ▼
Frontend stores JWT
```

### Login

```text
Frontend
   │
   │ POST /api/auth/login
   ▼
Spring Boot
   │
   ├── Find user
   ├── Verify BCrypt password
   └── Generate JWT
   │
   ▼
Frontend stores token
```

For authenticated API requests, the frontend sends:

```http
Authorization: Bearer <JWT_TOKEN>
```

The backend JWT filter validates the token and establishes the authenticated user before the request reaches protected controllers.

---

# 6. Authorization and Ownership

Authentication determines **who the user is**.

Authorization determines **what the user is allowed to do**.

For post editing and deletion, ownership is enforced on the **server**, not only in the frontend.

For example:

```text
User A
   │
   └── Creates Post #10

User B
   │
   └── PUT /api/posts/10
             │
             ▼
        Backend checks
        authenticated user
        against post author
             │
             ▼
        403 Forbidden
```

The frontend may hide edit/delete controls for non-owners, but this is only a UI convenience.

The actual security boundary is the backend ownership check.

---

# 7. Database

The application uses MySQL.

Create the database:

```sql
CREATE DATABASE blog_db;
```

The application uses JPA/Hibernate to manage the database schema.

The main entities are:

### User

```text
id
name
email
password
```

### Post

```text
id
title
content
category
author_id
created_at
updated_at
```

Each post belongs to one authenticated user.

---

# 8. Environment Configuration

## Backend

Create:

```text
backend/.env
```

Example:

```env
DB_URL=jdbc:mysql://localhost:3306/blog_db
DB_USERNAME=root
DB_PASSWORD=your_mysql_password

JWT_SECRET=your-super-secret-jwt-key-change-this-to-a-long-random-value
JWT_EXPIRATION=3600000
```

The backend imports these values through Spring configuration.

Do not commit the real `.env` file.

Use `.env.example` as the configuration template.

---

## Frontend

Create:

```text
frontend/.env.local
```

with:

```env
NEXT_PUBLIC_API_URL=http://localhost:8080/api
```

---

# 9. Running the Backend

Open a terminal in:

```text
backend/
```

Make sure MySQL is running and the `blog_db` database exists.

Then run:

```bash
mvn spring-boot:run
```

The backend will run at:

```text
http://localhost:8080
```

The REST API base URL is:

```text
http://localhost:8080/api
```

---

# 10. Running the Frontend

Open another terminal in:

```text
frontend/
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The frontend will run at:

```text
http://localhost:3000
```

---

# 11. API Documentation

## Authentication

### Register

```http
POST /api/auth/register
```

Request:

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

Response:

```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "token": "JWT_TOKEN"
}
```

---

### Login

```http
POST /api/auth/login
```

Request:

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

Response:

```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "token": "JWT_TOKEN"
}
```

---

### Logout

```http
POST /api/auth/logout
```

Requires authentication.

The frontend clears its stored authentication state after logout.

---

# 12. Posts API

### Get all posts

```http
GET /api/posts
```

Authentication:

```text
Not required
```

Returns posts ordered by creation date.

---

### Get a post

```http
GET /api/posts/{id}
```

Authentication:

```text
Not required
```

Example:

```http
GET /api/posts/1
```

---

### Create a post

```http
POST /api/posts
```

Authentication:

```text
Required
```

Request:

```json
{
  "title": "Building Better Software",
  "content": "Software development is about solving problems...",
  "category": "Development"
}
```

The backend automatically assigns the authenticated user as the author.

The backend also generates:

```text
createdAt
updatedAt
```

---

### Update a post

```http
PUT /api/posts/{id}
```

Authentication:

```text
Required
```

Request:

```json
{
  "title": "Updated Title",
  "content": "Updated content...",
  "category": "Technology"
}
```

Only the post owner can update the post.

---

### Delete a post

```http
DELETE /api/posts/{id}
```

Authentication:

```text
Required
```

Only the post owner can delete the post.

Successful deletion returns:

```http
204 No Content
```

---

# 13. Categories

BlogSpace currently supports the following categories:

```text
Technology
Design
Development
Productivity
Lifestyle
Creativity
```

The frontend also provides an `All` option when browsing posts.

If no category is supplied during post creation, the backend defaults to:

```text
Technology
```

---

# 14. Validation

Validation is performed on both the frontend and backend.

### Title

```text
Required
Maximum 200 characters
```

### Content

```text
Required
```

### Category

```text
Maximum 50 characters
```

The backend uses Jakarta Bean Validation to ensure that invalid requests cannot bypass frontend validation.

For example:

```java
@NotBlank
@Size(max = 200)
private String title;
```

This provides server-side protection even if a malicious or modified client sends invalid data.

---

# 15. HTTP Status Codes

The API uses appropriate HTTP status codes.

| Status | Meaning |
|---|---|
| `200` | Successful request |
| `201` | Resource successfully created |
| `204` | Resource successfully deleted |
| `400` | Invalid request or validation failure |
| `401` | Authentication required or invalid authentication |
| `403` | User is authenticated but not authorized |
| `404` | Resource not found |
| `500` | Unexpected server error |

Errors use a consistent response format.

Example:

```json
{
  "status": 400,
  "message": "Title is required",
  "timestamp": "2026-11-29T10:30:00"
}
```

---

# 16. Security Design

Several security measures are implemented.

### Password security

Passwords are never stored as plain text.

They are hashed using:

```text
BCrypt
```

### JWT

JWT is used for stateless authentication between the frontend and backend.

### Authorization

Post modification and deletion are protected by server-side ownership checks.

### CORS

The backend allows requests from the configured frontend origin:

```text
http://localhost:3000
```

### Environment variables

Database credentials and JWT secrets are stored outside the source code.

---

# 17. Frontend Authentication Storage

After successful registration or login, the frontend stores:

```text
JWT token
User information
```

The token is attached to authenticated API requests using:

```http
Authorization: Bearer <token>
```

On logout, the frontend removes the stored authentication data.

---

# 18. Responsive Design

The application was designed for both desktop and mobile devices.

Responsive considerations include:

- Mobile navigation
- Responsive post cards
- Mobile-friendly forms
- Responsive create/edit editor
- Mobile publish/save controls
- Responsive post details
- Flexible typography
- Responsive image sizing
- Touch-friendly buttons
- Horizontal category navigation where appropriate

The application avoids relying on desktop-only layouts.

---

# 19. Dynamic Routes

Next.js App Router dynamic routes are used for individual posts.

Example:

```text
/posts/1
/posts/2
/posts/3
```

The edit route follows:

```text
/posts/[id]/edit
```

The dynamic route uses a server page component to resolve the route parameter before passing it to the client-side editor.

This avoids blocking prerender issues caused by reading route parameters directly through client-side routing hooks.

---

# 20. Error Handling

The frontend handles common API errors and provides user-friendly messages.

Examples include:

```text
Invalid credentials
Post not found
You are not allowed to edit this story
You are not allowed to delete this story
Title is required
Content is required
Unable to load this story
Unable to publish your story
```

The backend provides centralized exception handling through a global exception handler.

Security exceptions are also returned as JSON rather than exposing default HTML error pages.

---

# 21. Testing

The backend includes automated tests covering the major application layers and security behavior.

Test coverage includes:

### Service tests

```text
PostServiceTest
UserServiceTest
```

### Controller tests

```text
PostControllerTest
AuthControllerTest
```

### Security integration tests

```text
SecurityIntegrationTest
```

### API integration tests

The API flows were also tested to verify:

- Authentication
- Protected endpoints
- Public endpoints
- Post creation
- Post retrieval
- Post updating
- Post deletion
- Ownership restrictions
- Validation
- HTTP status codes

---

# 22. Test Flow

A complete manual test flow is:

```text
Register
   ↓
Login
   ↓
Create post
   ↓
View post
   ↓
Edit own post
   ↓
Delete own post
   ↓
Logout
```

Ownership testing:

```text
User A creates Post A
        ↓
User B attempts to edit Post A
        ↓
403 Forbidden
```

and:

```text
User B attempts to delete Post A
        ↓
403 Forbidden
```

---

# 23. Design Decisions and Tradeoffs

## JWT instead of server sessions

JWT was selected to keep the backend stateless and make communication between the Next.js frontend and Spring Boot API straightforward.

**Tradeoff:** Token revocation is more complicated than traditional server-side sessions. For this assessment, the stateless approach provides a clean API architecture.

---

## DTOs instead of exposing entities

Request and response DTOs are used instead of directly exposing JPA entities.

This provides better control over the API contract and prevents database-specific implementation details from becoming part of the public API.

---

## Server-side ownership checks

Ownership is checked inside the backend service layer.

This was intentionally chosen because hiding edit/delete buttons in the frontend is not sufficient for authorization.

The server remains the final authority.

---

## JPA/Hibernate

Spring Data JPA was used to reduce boilerplate database code and provide straightforward repository operations.

This keeps CRUD operations simple while maintaining a clear service/repository separation.

---

## localStorage for frontend authentication

The JWT is stored on the frontend so authenticated requests can include the token.

**Tradeoff:** localStorage-based JWT storage is simpler for this assessment but can be exposed by client-side JavaScript if an XSS vulnerability exists.

For a production system, an HttpOnly secure cookie-based authentication strategy could provide stronger protection against token theft through JavaScript.

---

## Category implementation

Categories use a controlled set of frontend options while the backend accepts and validates the category field.

This keeps the current application simple without introducing an additional category database table.

A larger production system could use a dedicated category entity if categories required descriptions, permissions, ordering, or administrator management.

---

# 24. Production Improvements

If this application were extended beyond the assessment, potential improvements would include:

- Refresh tokens
- HttpOnly secure cookies
- Pagination
- Search
- Rich text/Markdown editor
- Image uploads
- Post drafts
- Comments
- Likes/bookmarks
- User profiles
- Email verification
- Password reset
- Rate limiting
- API documentation with OpenAPI/Swagger
- Database migrations using Flyway or Liquibase
- Automated CI/CD
- Production logging and monitoring
- Automated frontend testing
- Automated end-to-end testing

These features were intentionally kept outside the scope of the assessment.

---

# 25. Example Test Account

For local testing, create an account through the registration page.

Example:

```text
Name:
Test User

Email:
test@example.com

Password:
Test@12345
```

If this account is not already present in the local database, register it through:

```text
http://localhost:3000/register
```

---

# 26. Local Development URLs

Frontend:

```text
http://localhost:3000
```

Backend:

```text
http://localhost:8080
```

API:

```text
http://localhost:8080/api
```

---

# 27. Running Both Applications

Start MySQL first.

Then start the backend:

```bash
cd backend
mvn spring-boot:run
```

In another terminal, start the frontend:

```bash
cd frontend
npm install
npm run dev
```

Then open:

```text
http://localhost:3000
```

---

# 28. Project Goals

The application was designed to demonstrate:

- Full-stack development
- REST API design
- Spring Boot architecture
- Secure authentication
- JWT implementation
- BCrypt password hashing
- Server-side authorization
- Database integration
- Frontend/backend integration
- Form validation
- Error handling
- Responsive UI development
- Automated testing
- Maintainable project structure

---

# 29. Conclusion

BlogSpace provides a complete full-stack blogging workflow from account creation and authentication through post creation, editing, reading, and deletion.

The application separates frontend presentation from backend business logic while keeping authentication and authorization responsibilities on the server.

The implementation prioritizes:

```text
Security
   +
Validation
   +
Clean Architecture
   +
Responsive UI
   +
Maintainability
```

This makes the project suitable as a demonstration of modern full-stack application development using **Next.js, React, Spring Boot, Spring Security, JWT, JPA, and MySQL**.