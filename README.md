# Real-Time Private Chat Application

A real-time, one-on-one private messaging application built with the MERN stack (MongoDB, Express, React, Node.js) and Socket.io.

## Features Completed
- **1-on-1 Private Messaging:** Users can chat privately in dedicated Socket.io rooms.
- **REST APIs:** Send messages and fetch chat history with pagination.
- **Real-Time Communication:** Instant delivery without page refreshes using Socket.io.
- **User Authentication:** JWT-based login and registration with hashed passwords (bcrypt).

### Bonus Features Implemented
- ✅ Username-based login with real secure authentication (JWT + bcrypt).
- ✅ Typing indicators scoped to private chat rooms.
- ✅ Online/offline user status with human-readable "Last Seen" timestamps.
- ✅ Message read receipts (ticks) updated in real-time.
- ✅ All users and messages persisted securely in **MongoDB**.

---

## Environment Variables

### Backend (`backend/.env`)
Create a `.env` file in the `backend` directory:
```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
CLIENT_URL=http://localhost:5173
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d
```

### Frontend (`frontend/.env`)
Create a `.env` file in the `frontend` directory:
```env
VITE_BACKEND_URL=http://localhost:5000
```

---

## Project Setup Instructions

1. **Clone the repository.**
2. **Install dependencies for both backend and frontend:**
   ```bash
   cd backend
   npm install

   cd ../frontend
   npm install
   ```

## Steps to Run the Backend
The backend uses `nodemon` for auto-reloading during development.
```bash
cd backend
npm run dev
```
*The server will start on `http://localhost:5000`.*

## Steps to Run the Frontend
The frontend uses Vite for fast development and HMR.
```bash
cd frontend
npm run dev
```
*The React app will be accessible at `http://localhost:5173`.*

---

## Design Decisions

1. **Architecture (Private Rooms):** Instead of broadcasting globally, Socket.io rooms are used. Room IDs are generated deterministically by sorting the two participants' usernames alphabetically (e.g., `alice__bob`). Both users join this identical room string.
2. **Global Toast System:** A custom Context API-based toast notification system is used instead of alerts for elegant, non-blocking error/success UI handling.
3. **Lazy Socket Connection:** The `socket.io-client` does not auto-connect. It waits until the user logs in so that it can pass the JWT token in the connection handshake to prevent unauthenticated socket connections.
4. **Backend Logger:** Added a custom colored terminal logger for clear, formatted logs and request tracing.

## Assumptions Made

1. **User Discovery:** It's assumed that any registered user can message any other registered user directly. We expose a list of all registered users immediately after login without requiring a "friend request" system.
2. **Stateless JWTs:** For simplicity in this demo, JWTs are stored in `localStorage` and token invalidation on logout is handled by clearing client-storage and marking the user offline in the database.
3. **Message Pagination:** The chat history API loads 50 messages per page by default.
