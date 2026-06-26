# 💬 ProdigyChat — Real-Time Chat Application

**Prodigy InfoTech Internship · Full Stack Development · Task 04**

A production-ready, full-stack real-time chat application built with the MERN stack and Socket.IO, featuring JWT authentication, one-to-one messaging, online/offline status, typing indicators, and an admin dashboard.

---

## 🚀 Tech Stack

| Layer      | Technology                                      |
|------------|-------------------------------------------------|
| Frontend   | React 18, Vite, Tailwind CSS, Socket.IO-Client  |
| Backend    | Node.js, Express.js, Socket.IO                  |
| Database   | MongoDB Atlas (Mongoose ODM)                    |
| Auth       | JWT (JSON Web Tokens) + bcryptjs                |
| Deployment | Render (backend) · Vercel (frontend)            |

---

## ✨ Features

### Authentication
- ✅ Register with name, email, password
- ✅ Login with JWT token
- ✅ Protected routes (frontend + backend)
- ✅ Auto logout on token expiry
- ✅ Profile update & password change

### Real-Time Chat
- ✅ One-to-one messaging via Socket.IO
- ✅ Instant message delivery
- ✅ Messages saved to MongoDB
- ✅ Full chat history on load
- ✅ Auto-scroll to latest message
- ✅ Online / Offline status indicators
- ✅ Typing indicator (live)
- ✅ Read receipts (✓ / ✓✓)
- ✅ Message timestamps
- ✅ Date dividers in chat

### User Features
- ✅ User list with search
- ✅ Unread message badge counts
- ✅ User profile page (name, bio, avatar URL)
- ✅ Mobile-friendly responsive layout
- ✅ WhatsApp-style chat UI

### Admin Dashboard
- ✅ Overview stats (users, messages, active today, blocked)
- ✅ Messages-per-day bar chart (last 7 days)
- ✅ Top active users leaderboard
- ✅ Search & manage all users
- ✅ Block / Unblock users
- ✅ Delete users (cascade deletes messages)
- ✅ Admin-only protected routes

---

## 📁 Project Structure

```
PRODIGY_FSD_04/
├── package.json                    # Root – installs & runs both
├── README.md
├── render.yaml                     # Render deployment config
├── .gitignore
├── ProdigyChat_Postman_Collection.json
│
├── backend/
│   ├── server.js                   # Express + Socket.IO entry point
│   ├── package.json
│   ├── .env.example
│   ├── .gitignore
│   ├── config/
│   │   ├── db.js                   # MongoDB connection
│   │   └── socket.js               # Socket.IO event handlers
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── messageController.js
│   │   └── adminController.js
│   ├── middleware/
│   │   ├── authMiddleware.js       # JWT protect + adminOnly
│   │   └── errorMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   └── Message.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── messageRoutes.js
│   │   └── adminRoutes.js
│   └── utils/
│       ├── generateToken.js
│       └── seedAdmin.js            # Creates default admin user
│
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── vercel.json                 # SPA routing for Vercel
    ├── .env.example
    ├── .gitignore
    └── src/
        ├── main.jsx
        ├── App.jsx                 # Routes & guards
        ├── index.css               # Tailwind + custom styles
        ├── utils/
        │   └── api.js              # Axios instance with interceptors
        ├── context/
        │   ├── AuthContext.jsx     # User auth state
        │   ├── SocketContext.jsx   # Socket.IO connection
        │   └── ChatContext.jsx     # Chat state & socket events
        ├── components/
        │   ├── common/
        │   │   ├── Avatar.jsx
        │   │   └── LoadingSpinner.jsx
        │   └── chat/
        │       ├── Sidebar.jsx
        │       ├── ChatWindow.jsx
        │       ├── MessageBubble.jsx
        │       └── TypingIndicator.jsx
        └── pages/
            ├── LoginPage.jsx
            ├── RegisterPage.jsx
            ├── HomePage.jsx
            ├── ProfilePage.jsx
            └── AdminPage.jsx
```

---

## ⚡ Quick Start (Local Development)

### Prerequisites
- Node.js ≥ 18
- MongoDB Atlas account (free tier works)
- npm ≥ 8

### 1. Clone & Install

```bash
git clone https://github.com/YOUR_USERNAME/PRODIGY_FSD_04.git
cd PRODIGY_FSD_04
npm run install:all
```

### 2. Configure Backend

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/prodigy-chat?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_key_minimum_32_chars
JWT_EXPIRE=7d
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

### 3. Seed the Admin User

```bash
cd backend
node utils/seedAdmin.js
```

This creates:
- **Email:** `admin@prodigy.com`
- **Password:** `admin123`

### 4. Run Development Servers

From the project root:

```bash
npm run dev
```

This starts:
- Backend API: **http://localhost:5000**
- Frontend dev server: **http://localhost:5173**

---

## 🌐 API Endpoints

### Auth — `/api/auth`

| Method | Endpoint          | Access  | Description           |
|--------|-------------------|---------|-----------------------|
| POST   | `/register`       | Public  | Register new user     |
| POST   | `/login`          | Public  | Login, returns JWT    |
| GET    | `/me`             | Private | Get current user      |
| PUT    | `/profile`        | Private | Update profile        |
| PUT    | `/change-password`| Private | Change password       |

### Users — `/api/users`

| Method | Endpoint   | Access  | Description                     |
|--------|------------|---------|---------------------------------|
| GET    | `/`        | Private | List users (supports `?search=`) |
| GET    | `/:id`     | Private | Get user by ID                  |

### Messages — `/api/messages`

| Method | Endpoint           | Access  | Description                    |
|--------|--------------------|---------|--------------------------------|
| POST   | `/`                | Private | Send a message                 |
| GET    | `/unread`          | Private | Get unread counts by sender    |
| GET    | `/:userId`         | Private | Get chat history with user     |
| PUT    | `/read/:senderId`  | Private | Mark messages as read          |

### Admin — `/api/admin`

| Method | Endpoint             | Access | Description              |
|--------|----------------------|--------|--------------------------|
| GET    | `/users`             | Admin  | List all users           |
| GET    | `/stats`             | Admin  | Dashboard statistics     |
| PUT    | `/users/:id/block`   | Admin  | Toggle block user        |
| DELETE | `/users/:id`         | Admin  | Delete user + messages   |

---

## 🔌 Socket.IO Events

### Client → Server

| Event          | Payload                        | Description              |
|----------------|--------------------------------|--------------------------|
| `user:online`  | `userId`                       | Mark user online         |
| `chat:join`    | `chatId`                       | Join a chat room         |
| `chat:leave`   | `chatId`                       | Leave a chat room        |
| `typing:start` | `{ chatId, userId }`           | Start typing             |
| `typing:stop`  | `{ chatId, userId }`           | Stop typing              |
| `messages:read`| `{ chatId, userId }`           | Mark messages as read    |

### Server → Client

| Event            | Payload                     | Description              |
|------------------|-----------------------------|--------------------------|
| `users:online`   | `[userId, ...]`             | Online users list        |
| `message:receive`| Message object              | New incoming message     |
| `typing:start`   | `{ userId, chatId }`        | Someone is typing        |
| `typing:stop`    | `{ userId, chatId }`        | Stopped typing           |
| `messages:read`  | `{ chatId, userId }`        | Messages marked as read  |

---

## 🚀 Deployment

### Backend → Render

1. Push code to GitHub
2. Create new **Web Service** on Render
3. Set **Root Directory** to `backend`
4. Set **Build Command**: `npm install`
5. Set **Start Command**: `npm start`
6. Add environment variables from `backend/.env.example`
7. Set `CLIENT_URL` to your Vercel frontend URL

Or use the included `render.yaml` for Blueprint deployment.

### Frontend → Vercel

1. Import your GitHub repo on Vercel
2. Set **Root Directory** to `frontend`
3. Set **Build Command**: `npm run build`
4. Set **Output Directory**: `dist`
5. Add `VITE_SERVER_URL` = your Render backend URL

The `frontend/vercel.json` handles SPA routing automatically.

---

## 🗄️ Database Collections

### `users`
```json
{
  "_id": "ObjectId",
  "name": "string",
  "email": "string (unique)",
  "password": "string (hashed)",
  "avatar": "string (URL)",
  "bio": "string",
  "role": "user | admin",
  "isBlocked": "boolean",
  "lastSeen": "Date",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

### `messages`
```json
{
  "_id": "ObjectId",
  "sender": "ObjectId (ref: User)",
  "receiver": "ObjectId (ref: User)",
  "content": "string",
  "isRead": "boolean",
  "readAt": "Date",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

---

## 🧪 Testing with Postman

1. Import `ProdigyChat_Postman_Collection.json` into Postman
2. Set the `baseUrl` collection variable to `http://localhost:5000/api`
3. Run **Register** or **Login** — the token auto-saves
4. All other requests use `Bearer {{token}}` automatically

---

## 🛡️ Security Features

- Passwords hashed with **bcryptjs** (12 salt rounds)
- **JWT** tokens with configurable expiry
- Auth middleware protects all private routes
- Admin middleware restricts dashboard access
- Input validation via **express-validator**
- CORS configured for specific origins only
- Blocked users cannot authenticate

---

## 👨‍💻 Author

**Prodigy InfoTech Internship – Task 04**  
Full Stack Development Track  
MERN Stack + Socket.IO Real-Time Chat

---

## 📄 License

MIT License — free for personal and educational use.
