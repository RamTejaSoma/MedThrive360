# 🏥 MedThrive360  
### Digital Healthcare & Appointment Management Platform

![Status](https://img.shields.io/badge/Status-Active-success)
![Stack](https://img.shields.io/badge/Stack-MERN-blue)
![Payments](https://img.shields.io/badge/Payments-Razorpay-3399cc)
![License](https://img.shields.io/badge/License-MIT-yellow)

**MedThrive360** is a full-stack healthcare web application built to digitize and streamline hospital and clinic operations.  
It provides **secure role-based access**, **online appointment booking**, **doctor management**, and **integrated digital payments** through a scalable MERN-based architecture.

🔗 **Live Demo:** https://medthrive360.vercel.app/

---

## 📌 Problem Statement

Healthcare systems often rely on manual appointment handling, leading to inefficiency, long wait times, and poor coordination between patients, doctors, and administrators.

**MedThrive360 solves this by offering a centralized, secure, and digital healthcare management platform.**

---

## 🚀 Key Features

- Role-Based Access Control (Patient, Doctor, Admin)
- Secure Authentication & Authorization (JWT)
- Online Appointment Booking System
- Doctor Availability & Schedule Management
- Admin Dashboard for System Control
- Integrated Razorpay Payment Gateway
- Responsive & User-Friendly Interface
- Scalable REST API Architecture

---

## 👥 User Roles & Functionalities

### 🧑‍💼 Patient
- Secure registration and login
- Browse doctors and specializations
- Book appointments online
- Pay consultation fees securely
- View appointment history

### 👨‍⚕️ Doctor
- Secure doctor login
- View upcoming appointments
- Manage availability and schedules
- Access patient appointment details

### 🛡 Admin
- Add, update, or remove doctors
- Monitor all appointments
- Manage platform operations
- Centralized administrative dashboard

---

## 💳 Payment Gateway Integration (Razorpay)

MedThrive360 integrates **Razorpay** to enable secure and seamless online payments during appointment booking.

- Razorpay Checkout for frontend payments
- Backend order creation and verification
- Supports **UPI, Cards, Net Banking, and Wallets**
- Appointment is confirmed only after successful payment
- Sensitive credentials handled via environment variables


No card or UPI details are stored on the server.

---

## 🏗 System Architecture

Frontend (React)
->
REST APIs (Express.js)
->
Backend (Node.js)
->
Database (MongoDB)



---

## 🧰 Tech Stack

### Frontend
- React.js
- JavaScript (ES6+)
- HTML5 / CSS3
- Axios

### Backend
- Node.js
- Express.js
- JWT Authentication
- Razorpay Node SDK

### Database
- MongoDB
- Mongoose ODM

### Deployment
- Frontend: Vercel
- Backend: Configurable (Render / Railway / AWS)

---

## 📂 Project Structure
```text
MedThrive360/
│
├── admin/ # Admin dashboard
│
├── backend/ # Server, APIs, DB logic
│ ├── controllers/
│ ├── models/
│ ├── routes/
│ ├── middleware/
│ └── config/
│
├── frontend/ # React client
│ ├── components/
│ ├── pages/
│ ├── context/
│ └── services/
│
├── .gitignore
├── package.json
└── README.md
```
---

## ⚙️ Installation & Setup

### 1️⃣ Clone the Repository
```bash
git clone https://github.com/RamTejaSoma/MedThrive360.git
cd MedThrive360
```

2️⃣ Backend Setup
```bash
cd backend
npm install
npm start
```

Create a .env file:
```bash
PORT=5000
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_secret_key
RAZORPAY_KEY_ID=your_key_id
RAZORPAY_KEY_SECRET=your_key_secret
```


3️⃣ Frontend Setup
```bash
cd frontend
npm install
npm run dev
```


## 🔗 Sample API Endpoints
| Method | Endpoint             | Description             |
| ------ | -------------------- | ----------------------- |
| POST   | /api/auth/login      | User login              |
| POST   | /api/auth/register   | User registration       |
| GET    | /api/doctors         | Get all doctors         |
| POST   | /api/appointments    | Book appointment        |
| POST   | /api/payments/verify | Verify Razorpay payment |


---
## 🔮 Future Enhancements

- Appointment cancellation and refunds
- Email / SMS notifications
- Doctor ratings and reviews
- Prescription management
- Telemedicine support

---

## 🤝 Contributing

Contributions are welcome.
Fork the repository, create a new branch, commit your changes, and open a pull request.

## 👨‍💻 Author

- Ram Teja Soma
- Full-Stack Developer
- GitHub: https://github.com/RamTejaSoma
---
