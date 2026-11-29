# Nestora

Nestora is a full-stack real estate platform for the Indian market. Users can browse, list, and enquire about properties for sale or rent across Indian cities.

## Features

- Browse and search properties by city, locality, type, price, and bedrooms
- Property detail page with image gallery and viewing appointment booking
- User registration, login, and JWT-based authentication
- Password reset via email (Nodemailer + Gmail SMTP)
- Create, edit, and delete your own property listings
- Upload up to 4 property images via ImageKit
- Book viewing appointments as a guest or logged-in user
- Dashboard to manage your listings and appointments
- Property owners can view and update appointment statuses

## Tech Stack

**Frontend:** React, TypeScript, Vite, React Router, Axios, plain CSS  
**Backend:** Node.js, Express.js, Mongoose, JWT, bcryptjs, Multer, ImageKit SDK, Nodemailer  
**Database:** MongoDB Atlas  
**Image Storage:** ImageKit  
**Email:** Gmail SMTP via Nodemailer

## Project Structure

```
real-estate/
├── client/           # React frontend (deploy to Vercel)
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   └── styles/
│   └── vercel.json
└── server/           # Express backend (deploy to Render)
    ├── config/
    ├── controllers/
    ├── middleware/
    ├── models/
    ├── routes/
    └── utils/
```

## Getting Started

```bash
# Install all dependencies
cd server && npm install
cd ../client && npm install

# Start backend (from server/)
npm run dev

# Start frontend (from client/)
npm run dev
```

Seed sample properties:
```bash
cd server && node utils/seed.js
```

## Environment Variables

Copy `server/.env.example` → `server/.env` and fill in your values.  
Copy `client/.env.example` → `client/.env`.

## Deployment

- **Frontend:** Deploy `client/` to Vercel. Set `VITE_API_URL` to your backend URL.
- **Backend:** Deploy `server/` to Render. Add all environment variables from `.env.example`.

## Live Website

<!-- Add your Vercel URL here after deployment -->

## GitHub Repository

<!-- Add your GitHub repository URL here -->
