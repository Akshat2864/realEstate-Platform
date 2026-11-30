# 🏡 DreamDwell — Real Estate Platform

**DreamDwell** is a full-stack real estate platform that makes property discovery, listing management, and appointment scheduling easier. Users can explore properties, search and filter listings, connect with property owners, and manage property visits through an intuitive interface.

🌐 **Live Demo:** https://real-estate-platform-theta-three.vercel.app/

🚀 **Backend API:** https://dreamdwell-backend-qel0.onrender.com/

---

## 📸 Screenshots

### 🏠 Home Page
![DreamDwell Home](./screenshots/home.jpg)

### 🔍 Property Listings
![Property Listings](./screenshots/properties.jpg)

### 🏡 Property Details
![Property Details](./screenshots/property-details.jpg)

### 🔐 Login Page
![Login Page](./screenshots/login.jpg)

### 📊 Dashboard
![Dashboard](./screenshots/dashboard.jpg)

### 📊 Appointments
![Dashboard](./screenshots/appointments.jpg)

---

## ✨ Features

### 🏠 Property Discovery
- Browse available properties for sale and rent.
- View detailed property information and image galleries.
- Search properties by city and location.
- Filter by price, property type, listing type, and area.
- Sort listings by newest, oldest, and price.
- Pagination for property listings.

### 🔐 Authentication & Security
- User registration and login.
- JWT-based authentication using HTTP-only cookies.
- Protected routes and authenticated user sessions.
- Secure password hashing with bcrypt.
- Forgot password and password reset functionality through email.
- Rate limiting for authentication and password reset endpoints.
- Security headers using Helmet.
- CORS configuration with credential support.

### 🏢 Property Management
- Create property listings with multiple images.
- Upload and manage property images using ImageKit.
- Edit existing property details.
- Replace property image galleries.
- Delete property listings.
- View and manage personal listings.
- Owner-based authorization to protect property operations.

### 📅 Appointment Management
- Schedule property visits.
- Automatic two-hour appointment duration.
- Prevent overlapping appointments for the same property owner, including across different properties.
- View booked appointments.
- View appointments received as a property owner.
- Cancel eligible upcoming appointments.
- Prevent property deletion when upcoming confirmed appointments exist.

### 👤 User Profile
- View account information.
- Update profile name.
- Manage account-related activities.

---

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React, TypeScript |
| Styling | Tailwind CSS |
| Routing | React Router |
| HTTP Client | Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Authentication | JWT, HTTP-only Cookies, bcrypt |
| Image Storage | ImageKit |
| Email Service | Nodemailer |
| Security | Helmet, express-rate-limit |
| Deployment | Vercel, Render |

---

## 📁 Project Structure

```text
DreamDwell/
│
├── backend/
│   ├── config/
│   │   ├── db.js
│   │   └── imagekit.js
│   │
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── user.controller.js
│   │   ├── property.controller.js
│   │   └── appointment.controller.js
│   │
│   ├── middlewares/
│   │   ├── auth.middleware.js
│   │   └── rateLimit.middleware.js
│   │
│   ├── models/
│   │   ├── user.model.js
│   │   ├── property.model.js
│   │   └── appointment.model.js
│   │
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── user.routes.js
│   │   ├── property.routes.js
│   │   └── appointment.routes.js
│   │
│   ├── services/
│   │   ├── email.service.js
│   │   └── imagekit.service.js
│   │
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── types/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   │
│   ├── index.html
│   ├── vite.config.ts
│   ├── vercel.json
│   └── package.json
│
└── README.md
```

---

## ⚙️ Installation & Setup

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- MongoDB Atlas account
- ImageKit account
- Gmail account with an App Password for email functionality

### 1. Clone the Repository

```bash
git clone https://github.com/Akshat2864/realEstate-Platform.git
cd DreamDwell
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=3000
NODE_ENV=development

MONGO_URI=your_mongodb_atlas_connection_string

JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d

CLIENT_URL=http://localhost:5173

IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key

EMAIL_USER=your_email_address
EMAIL_PASS=your_google_app_password
```

Start the backend development server:

```bash
npm run dev
```

Backend runs at:

```text
http://localhost:3000
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_URL=http://localhost:3000/api
```

Start the frontend development server:

```bash
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

---

## 🔗 API Endpoints

Base URL:

```text
/api
```

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a new user |
| POST | `/auth/login` | Login user |
| POST | `/auth/logout` | Logout user |
| POST | `/auth/forgot-password` | Request password reset |
| POST | `/auth/reset-password/:token` | Reset password |

### User APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/users/me` | Get current authenticated user |
| PUT | `/users/profile` | Update user profile |

### Property APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/properties` | Create property |
| GET | `/properties` | Get all properties with filters |
| GET | `/properties/:id` | Get property details |
| PUT | `/properties/:id` | Update property |
| DELETE | `/properties/:id` | Delete property |
| GET | `/properties/my-listings` | Get user's listings |

### Appointment APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/appointments` | Book an appointment |
| GET | `/appointments/my` | Get booked appointments |
| GET | `/appointments/received` | Get received appointments |
| PATCH | `/appointments/:id/cancel` | Cancel an appointment |

**Note:** Protected endpoints require valid authentication through the HTTP-only JWT cookie.

---

## 🔒 Environment Variables & Security

- Never commit `.env` files.
- Keep JWT secrets and ImageKit private keys on the backend.
- Configure production environment variables through the hosting provider.
- Use HTTPS in production.
- Use HTTP-only cookies for authentication.
- Configure CORS to allow only trusted frontend origins.
- Use strong database credentials.

---

## 🚀 Deployment

DreamDwell is deployed using:

| Application | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| Image Storage | ImageKit |

**Live Application:**  
https://real-estate-platform-theta-three.vercel.app/

**Backend:**  
https://dreamdwell-backend-qel0.onrender.com/

---

## 🔮 Future Improvements

- Property favorites and saved listings.
- Advanced property search.
- Integrated online payments.
- Real-time notifications.
- Map-based property discovery.
- Admin dashboard and property moderation.
- Custom domain and enhanced analytics.

---

## 👨‍💻 Author

**DreamDwell** — Built as a full-stack development project to explore real-world application development, REST API design, authentication, database management, cloud image storage, and deployment.

---

⭐ If you find this project interesting, consider giving the repository a star!

**Made with ❤️ and a lot of code.**
