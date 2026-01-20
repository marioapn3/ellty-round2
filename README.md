# Number Communication - Full Stack Application

A one-page application where users communicate through numbers. Users can start "discussions" with starting numbers and respond with mathematical operations, creating a tree structure similar to posts and comments in social networks.

## Tech Stack

- **Backend**: Node.js, TypeScript, Express, SQLite
- **Frontend**: React, TypeScript, Vite
- **Containerization**: Docker Compose

## Features

1. **Public Access**: Unregistered users can view the entire calculation tree
2. **User Authentication**: Users can register and login with username and password
3. **Starting Numbers**: Registered users can create starting numbers to begin a calculation chain
4. **Operations**: Registered users can add operations (+, -, *, /) to any calculation in the tree
5. **Tree Structure**: Calculations are displayed in a hierarchical tree structure showing the conversation flow

## Project Structure

```
fullstack/
├── backend/
│   ├── src/
│   │   ├── database/      # Database setup and connection
│   │   ├── models/        # Data models (User, Calculation)
│   │   ├── routes/        # API routes (auth, calculations)
│   │   ├── middleware/    # Authentication middleware
│   │   └── index.ts       # Server entry point
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── services/      # API service layer
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts
├── docker-compose.yml
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 20+ and npm
- Docker and Docker Compose (optional, for containerized setup)

### Option 1: Docker Compose (Recommended)

1. Clone the repository
2. Navigate to the fullstack directory:
   ```bash
   cd fullstack
   ```

3. Start the services:
   ```bash
   docker-compose up
   ```

4. Access the application:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001

### Option 2: Manual Setup

#### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file (copy from `.env.example`):
   ```bash
   PORT=3001
   JWT_SECRET=your-secret-key-change-in-production
   NODE_ENV=development
   ```

4. Create the data directory:
   ```bash
   mkdir -p data
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

#### Frontend Setup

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
   npm run dev
   ```

4. Access the application at http://localhost:3000

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user
  ```json
  {
    "username": "user123",
    "password": "password123"
  }
  ```

- `POST /api/auth/login` - Login
  ```json
  {
    "username": "user123",
    "password": "password123"
  }
  ```

### Calculations

- `GET /api/calculations` - Get all calculations (tree structure) - Public
- `POST /api/calculations/start` - Create a starting number - Requires authentication
  ```json
  {
    "starting_number": 10
  }
  ```

- `POST /api/calculations/:id/operation` - Add operation to a calculation - Requires authentication
  ```json
  {
    "operation": "+",
    "right_operand": 5
  }
  ```

## Business Scenarios

✅ **Scenario 1**: Unregistered users can see the tree of all user posts on the page  
✅ **Scenario 2**: Unregistered users can create an account with username and password  
✅ **Scenario 3**: Unregistered users can authenticate and become registered users  
✅ **Scenario 4**: Registered users can start a chain of calculations by publishing a starting number  
✅ **Scenario 5**: Registered users can add operations on selected starting numbers  
✅ **Scenario 6**: Registered users can respond to any other calculations by publishing new ones  

## Development

### Backend Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Start production server

### Frontend Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## Database

The application uses SQLite for data storage. The database file is created automatically in the `backend/data/` directory on first run.

### Schema

**users**
- id (INTEGER PRIMARY KEY)
- username (TEXT UNIQUE)
- password (TEXT - hashed)
- created_at (DATETIME)

**calculations**
- id (INTEGER PRIMARY KEY)
- user_id (INTEGER - FK to users)
- parent_id (INTEGER - FK to calculations, NULL for starting numbers)
- starting_number (REAL - only for starting numbers)
- operation (TEXT - +, -, *, /)
- right_operand (REAL)
- result (REAL)
- created_at (DATETIME)

## Notes

- The application is designed to work in Chrome (latest version) as specified
- Cross-browser support is not a requirement
- Graphical design is minimal but functional
- Component-based approach is used for React components

## License

ISC
