# Express.js Authentication API

This project implements a secure authentication system using Express.js, MySQL, and JWT (JSON Web Tokens). It provides a robust backend API for user authentication and management.

## Features

- User authentication with JWT
- Secure password hashing using bcryptjs
- MySQL database integration
- RESTful API endpoints
- Environment variable configuration
- Development mode with auto-reload

## Tech Stack

- Node.js
- Express.js
- MySQL (with mysql2 driver)
- JWT (jsonwebtoken)
- bcryptjs for password hashing
- dotenv for environment management

## Prerequisites

- Node.js
- MySQL server
- npm or yarn package manager

## Installation

### Install dependencies:
   ```bash
   npm install
   ```

## Usage
### Production Mode

```bash
npm start
```

## API Endpoints

### Authentication Routes

- POST /api/auth/register - Register a new user
- POST /api/auth/login - Login user and get JWT token
- GET /api/auth/user - Get Registerd user's data

## Project Structure

```
├── config/
│   └── db.js          # Database configuration
├── middleware/
│   └── auth.js        # Authentication middleware
├── models/
│   └── User.js        # User model definition
├── routes/
│   └── auth.js        # Authentication routes
├── server.js          # Main application file
└── package.json       # Project dependencies
```

## Security Features

- Password hashing using bcryptjs
- JWT-based authentication
- Protected routes using middleware
- Environment variable configuration for sensitive data

