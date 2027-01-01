# Full-Stack Blog with Authentication

A blogging application built with Java, Spring Boot, React and MySQL.

## Features

- User registration and login
- BCrypt password hashing and JWT authentication
- Protected API routes
- Create, edit and delete posts
- Draft and published posts
- Public blog feed and personal dashboard

## Technology Stack

- Backend: Java 21, Spring Boot, Spring Security, Spring Data JPA, Maven
- Frontend: React, Vite, JavaScript, CSS
- Database: MySQL 8

## Project Structure

```text
01-Full-Stack-Blog/
├── backend/
│   └── blog-backend/
└── frontend/
```

## Run Locally

Create a MySQL database named `blog_db` and configure a database user with access to it.

Set `DB_PASSWORD` and `JWT_SECRET` as environment variables in the backend terminal. The JWT secret must be a Base64 encoded random key of at least 32 bytes before encoding. Keep both values private.

Start the backend from `backend/blog-backend`:

```powershell
.\mvnw.cmd spring-boot:run
```

Start the frontend from `frontend`:

```powershell
npm install
npm run dev
```

Open http://localhost:5173

## API Endpoints

| Method | Endpoint | Access |
|---|---|---|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| GET | /api/posts | Public |
| GET | /api/posts/{id} | Public |
| POST | /api/posts | JWT |
| PUT | /api/posts/{id} | JWT, owner |
| DELETE | /api/posts/{id} | JWT, owner |
| GET | /api/my-posts | JWT |

## Future Improvements

- Categories and search
- Comments and likes
- Automated tests
- Deployment