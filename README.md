# 💬 Real-Time Chat Application

A full-stack real-time chat application built with **React**, **Node.js**, **Express**, **Socket.io**, and **MongoDB**.

---

## 📸 Features

- ✅ Real-time messaging via **Socket.io** (no polling)
- ✅ Persistent chat history stored in **MongoDB**
- ✅ Username-based dummy authentication (session-scoped)
- ✅ Typing indicator (live "X is typing…" feedback)
- ✅ Online / offline user status in sidebar
- ✅ Message timestamps
- ✅ Message delivered / read receipts (✓ / ✓✓)
- ✅ Auto-scroll to newest message
- ✅ Graceful connection & disconnection handling
- ✅ Paginated REST API for chat history
- ✅ Dark-mode, responsive UI with Tailwind CSS

---

## 🗂️ Project Structure

```
chat-project/
├── backend/                  # Node.js + Express server
│   ├── config/
│   │   └── db.js             # MongoDB connection
│   ├── controllers/
│   │   └── messageController.js  # Request handlers
│   ├── models/
│   │   └── Message.js        # Mongoose schema
│   ├── routes/
│   │   └── messageRoutes.js  # REST API routes
│   ├── socket/
│   │   └── index.js          # Socket.io event handlers
│   ├── .env                  # Environment variables (not committed)
│   ├── server.js             # Entry point
│   └── package.json
│
└── frontend/                 # React + Vite app
    ├── src/
    │   ├── components/
    │   │   ├── LoginScreen.jsx       # Dummy username login
    │   │   ├── MessageList.jsx       # Scrollable message container
    │   │   ├── MessageBubble.jsx     # Single message bubble
    │   │   ├── MessageInput.jsx      # Input + send button
    │   │   ├── TypingIndicator.jsx   # Animated typing dots
    │   │   └── OnlineUsers.jsx       # Online user sidebar
    │   ├── App.jsx           # Root component & state
    │   ├── api.js            # Axios HTTP client
    │   ├── socket.js         # Socket.io client singleton
    │   ├── main.jsx          # React entry point
    │   └── index.css         # Tailwind + global styles
    ├── .env                  # Frontend environment variables
    ├── index.html
    └── package.json
```

---

## ⚙️ Prerequisites

| Tool | Version |
|------|---------|
| Node.js | ≥ 18.x |
| npm | ≥ 9.x |
| MongoDB | ≥ 6.x (local) or MongoDB Atlas |

---

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd chat-project
```

---

### 2. Backend Setup

```bash
cd backend
```

**Install dependencies:**

```bash
npm install
```

**Create the `.env` file:**

```bash
# backend/.env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/chatdb
CLIENT_URL=http://localhost:5173
```

**Run the backend:**

```bash
# Development (with auto-reload via nodemon)
npm run dev

# Production
npm start
```

The backend will start at: `http://localhost:5000`

---

### 3. Frontend Setup

```bash
cd frontend
```

**Install dependencies:**

```bash
npm install
```

**Create the `.env` file:**

```bash
# frontend/.env
VITE_BACKEND_URL=http://localhost:5000
```

**Run the frontend:**

```bash
npm run dev
```

The app will open at: `http://localhost:5173`

---

## 🌐 REST API Reference

### Base URL: `http://localhost:5000/api`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/messages` | Fetch chat history (supports `?limit=50&page=1`) |
| `POST` | `/messages` | Send a new message |
| `GET` | `/health` | Server health check |

**POST `/messages` — Request Body:**

```json
{
  "sender": "Alice",
  "content": "Hello, world!"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "_id": "...",
    "sender": "Alice",
    "content": "Hello, world!",
    "delivered": true,
    "read": false,
    "createdAt": "2025-01-01T00:00:00.000Z",
    "updatedAt": "2025-01-01T00:00:00.000Z"
  }
}
```

---

## 🔌 Socket.io Events

### Client → Server

| Event | Payload | Description |
|-------|---------|-------------|
| `userJoin` | `username: string` | Announce joining with a display name |
| `typing` | `username: string` | Notify others that this user is typing |
| `stopTyping` | — | Notify others that typing stopped |
| `messageRead` | `messageId: string` | Mark a message as read |

### Server → Client

| Event | Payload | Description |
|-------|---------|-------------|
| `newMessage` | `Message` object | Broadcast when a new message is saved |
| `onlineUsers` | `string[]` | Updated list of online usernames |
| `userStatus` | `{ username, status }` | "online" or "offline" notification |
| `typing` | `username: string` | Someone is typing |
| `stopTyping` | — | Typing stopped |
| `messageRead` | `messageId: string` | Message was read |

---

## 🌍 Environment Variables

### Backend (`backend/.env`)

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `5000` | HTTP server port |
| `MONGODB_URI` | `mongodb://localhost:27017/chatdb` | MongoDB connection string |
| `CLIENT_URL` | `http://localhost:5173` | Allowed CORS origin |

### Frontend (`frontend/.env`)

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_BACKEND_URL` | `http://localhost:5000` | Backend base URL |

---

## 🏗️ Design Decisions

1. **Monorepo with separate `frontend/` and `backend/` folders** — clear separation of concerns without requiring a complex monorepo tool.

2. **Socket.io for real-time + REST for persistence** — REST (`POST /api/messages`) handles saving to MongoDB and triggers a `newMessage` Socket.io broadcast so all clients receive the message instantly. This avoids duplicates and keeps the architecture simple.

3. **Socket.io factory pattern** — The `io` instance is injected into the message router via a factory function (`createMessageRouter(io)`) rather than using a global, making the dependency explicit and the code testable.

4. **Singleton socket client** — The frontend creates one `socket.js` module that exports a single Socket.io client instance. Components import it directly to avoid prop-drilling or context overhead.

5. **Session-based auth** — Usernames are stored in `sessionStorage` so they survive page refreshes but not new tabs, keeping the demo simple without a real auth server.

6. **`autoConnect: false` on the socket client** — The socket connects only after the user enters a username, preventing anonymous connections.

7. **Duplicate message guard in `App.jsx`** — The `newMessage` handler checks if the `_id` already exists before appending, preventing duplicates when the REST call and Socket.io event both arrive.

8. **Tailwind CSS v4 (`@tailwindcss/vite`)** — Uses the new Vite plugin integration for zero-config Tailwind with faster builds.

---

## 🤔 Assumptions Made

- Single global chat room (no multiple rooms / DMs).
- No persistent user accounts — username is captured per session only.
- MongoDB is available locally on the default port. For Atlas, replace `MONGODB_URI` with your connection string.
- The `read` field on messages is managed client-side via a Socket.io event; it is not automatically flipped by the server.
- No file/image uploads — text messages only.

---

## 🧪 Running Both Servers Simultaneously

Open **two terminals**:

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
```

Then open `http://localhost:5173` in **two browser windows** to test real-time messaging.

---

## 📦 Tech Stack Summary

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite, Tailwind CSS v4 |
| HTTP Client | Axios |
| Real-time (client) | Socket.io-client |
| Backend | Node.js, Express |
| Real-time (server) | Socket.io |
| Database | MongoDB with Mongoose |
| Dev tooling | Nodemon |
