# National Park Parking System

## Setup Instructions

### 1. Install Dependencies

Open two separate terminals:

**Terminal 1 - Backend:**
```bash
cd backend
npm install
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm install
```

### 2. Run the Application

**Terminal 1 - Backend (runs on port 5000):**
```bash
cd backend
npm start
```

**Terminal 2 - Frontend (runs on port 3000):**
```bash
cd frontend
npm run dev
```

### 3. Access the Application

Open browser at: http://localhost:3000

## Features

- **Authentication**: Login and Registration
- **Car Management**: Add, view, edit, delete cars (plate number, driver name, phone number)
- **Payment Management**: Add, view, edit, delete payments (plate number, driver name, duration, amount)
- **Homepage**: Dashboard with links to cars and payments

## Database

SQLite database file will be created automatically at: `backend/national.db`