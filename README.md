# Nestora 🏡
### Real Estate Listing and Property Management Platform

**Live Application:** [Visit Nestora](https://nestora-client-one.vercel.app/)

Nestora is a full-stack real estate web application designed to make property discovery and management easier. Users can explore available properties, view detailed information, list their own properties, and schedule appointments for property visits.

## ✨ Features

- **User Authentication:** Register, log in, and securely manage user accounts.
- **Property Listings:** Browse available properties with images and detailed descriptions.
- **Search & Filters:** Find properties based on different criteria.
- **Property Management:** Add, update, and delete your own property listings.
- **Image Uploads:** Upload and manage property images.
- **Appointment Booking:** Schedule property visits and manage appointments.
- **Password Recovery:** Reset forgotten passwords through email.
- **Responsive Design:** Access the application across different screen sizes.

## 🛠️ Tech Stack

| Frontend | Backend | Database & Services |
|---|---|---|
| React | Node.js | MongoDB Atlas |
| TypeScript | Express.js | ImageKit |
| Vite | REST API | Nodemailer |
| CSS | JWT Authentication | Mongoose |

## 📁 Project Structure

```text
Nestora/
│
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── context/
│       ├── services/
│       └── ...
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   └── server.js
│
├── package.json
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

**1. Clone the repository**

```bash
git clone <repository-url>
cd Nestora
```

**2. Install backend dependencies**

```bash
cd server
npm install
```

**3. Install frontend dependencies**

```bash
cd ../client
npm install
```

**4. Configure environment variables**

Create the required `.env` files using the provided `.env.example` files in the client and server directories.

Add the necessary database, authentication, image upload, email, and API configuration values.

**5. Run the application**

Start the backend and frontend in separate terminals using their respective npm scripts.

## 🔐 Security

- Passwords are hashed before storage.
- JWT is used for authentication.
- Protected routes restrict unauthorized access.
- Environment variables are used for sensitive configuration.
- API requests are protected with security middleware.

## 🚀 Deployment

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB Atlas

## 🎯 Project Objective

The objective of Nestora is to build a practical real estate platform while gaining hands-on experience with React, Node.js, Express, MongoDB, REST APIs, authentication, third-party integrations, and full-stack application deployment.

---

**Nestora – Find a place that feels like home.**
