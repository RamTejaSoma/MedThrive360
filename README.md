# 🏥 MedThrive360

### AI-Assisted Personalized Healthcare Platform for Appointments, Records & Consultations

![Status](https://img.shields.io/badge/Status-Active-success)
![Stack](https://img.shields.io/badge/Stack-MERN-blue)
![AI](https://img.shields.io/badge/AI-Powered-purple)
![Payments](https://img.shields.io/badge/Payments-Razorpay-3399cc)


**MedThrive360** is a full-stack digital healthcare platform designed to streamline appointment management, doctor-patient interactions, personalized health records, and AI-assisted medical consultations.

The platform provides **secure role-based access**, **online appointment booking**, **doctor management**, **digital payments**, **personalized consultation records**, and **AI-powered medical document analysis and conversational assistance** through a scalable MERN-based architecture.

🔗 **Live Demo:** [MedThrive360](https://medthrive360.vercel.app/)

---

## 📌 Problem Statement

Traditional healthcare systems often rely on fragmented records, manual appointment handling, and disconnected communication between patients and doctors.

Patients may have medical reports, prescriptions, medicines, diagnoses, and consultation notes stored across different places, making it difficult to maintain a centralized health history or obtain meaningful context during future consultations.

**MedThrive360 solves this by providing a centralized digital healthcare platform where patients can manage appointments, maintain personalized health records, communicate through consultations, upload medical documents, and interact with AI-powered healthcare features.**

---

## 🚀 Key Features

- Role-Based Access Control (Patient, Doctor, Admin)
- Secure Authentication & Authorization using JWT
- Online Appointment Booking System
- Doctor Availability & Schedule Management
- Admin Dashboard for System Control
- Integrated Razorpay Payment Gateway
- Personalized Patient Health Records
- Digital Consultation Management
- Consultation Notes, Diagnosis & Medicine Tracking
- Medical Document Upload
- AI-Powered Medical Document Text Extraction
- Structured Medical-Report Data
- Document-Level AI Chat
- Consultation-Level AI Chat
- AI-Powered Question Answering using Uploaded Medical Reports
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
- Maintain personalized health records
- Create and manage consultation records
- Add consultation details, diagnosis, medicines, notes, and reports
- Upload medical documents
- View extracted medical information from uploaded reports
- Ask questions about individual medical documents using AI
- Interact with AI at the consultation level using available medical context
- Access previous consultation information and medical history

### 👨‍⚕️ Doctor

- Secure doctor login
- View upcoming appointments
- Manage availability and schedules
- Access patient appointment details
- View relevant patient consultation information
- Review consultation notes, diagnosis, medicines, and medical reports

### 🛡 Admin

- Add, update, or remove doctors
- Monitor appointments
- Manage platform operations
- Manage doctor information and availability
- Access centralized administrative dashboard

---

## 🩺 Personalized Health Records & Consultations

MedThrive360 provides patients with a centralized space to maintain their **personalized healthcare information**.

Each consultation can contain relevant medical information such as:

- Consultation details
- Diagnosis
- Medicines
- Medical notes
- Medical reports
- Uploaded documents
- AI-assisted conversation 

This creates a structured digital health record that can be referenced during future consultations and AI-assisted interactions.

The goal is to keep important healthcare information organized around the patient's consultation history instead of storing medical documents and information as disconnected data.

---

## 🤖 AI-Powered Healthcare Features

MedThrive360 integrates AI capabilities into the consultation and medical-document workflow to help users interact with their healthcare information more effectively.

### 1️⃣ Consultation Chat

Patients can interact with an AI-powered chat within a consultation.

The consultation-level AI can use the available consultation context to help answer questions related to the information associated with that consultation.

---

### 2️⃣ Medical Document Upload

Patients can upload medical documents such as diagnostic reports and other healthcare-related files directly to their consultation records.

The uploaded documents become part of the patient's centralized medical history.

---

### 3️⃣ AI-Powered Document Text Extraction

Uploaded medical documents are processed using AI-powered extraction to identify and retrieve relevant textual information from the document.

This allows information from medical reports to be processed without requiring the patient to manually enter every detail.

---

### 4️⃣ Structured Medical-Report Data

Extracted information from medical reports can be converted into structured medical data.

Instead of treating the uploaded report only as a block of text, relevant information can be organized into meaningful fields that can be used by the application and AI features.

This structured representation also makes the medical information easier to reference during future interactions.

---

### 5️⃣ Document-Level AI Chat

Users can interact directly with an individual uploaded medical document.

The AI can use the extracted information from that specific document to answer questions about its contents.

This allows users to ask questions such as:

- What does this report indicate?
- What are the abnormal values?
- Explain this medical term.
- What information is present in this report?

---

### 6️⃣ Consultation-Level AI Chat

The consultation-level AI provides a broader context-aware interaction.

Instead of considering only one document, the AI can work with the relevant information associated with the consultation, including available:

- Consultation details
- Diagnosis
- Medicines
- Notes
- Medical reports
- Extracted document information

This enables a more contextual healthcare information assistant rather than a simple document question-answering system.

> **Note:** AI-generated information is intended to assist users in understanding their available healthcare information and should not be treated as a substitute for professional medical advice or diagnosis.

---

## 💳 Payment Gateway Integration (Razorpay)

MedThrive360 integrates **Razorpay** to enable secure and seamless online payments during appointment booking.

- Razorpay Checkout for frontend payments
- Backend order creation and verification
- Supports UPI, Cards, Net Banking, and Wallets
- Appointment confirmation is handled after successful payment verification
- Sensitive credentials are handled through environment variables
- No card or UPI details are stored on the application server

---

## 🏗 System Architecture

```text
                         ┌─────────────────────┐
                         │    React Frontend   │
                         │ Patient / Doctor /  │
                         │       Admin         │
                         └──────────┬──────────┘
                                    │
                                    ▼
                         ┌─────────────────────┐
                         │    REST APIs        │
                         │     Express.js      │
                         └──────────┬──────────┘
                                    │
              ┌─────────────────────┼─────────────────────┐
              │                     │                     │
              ▼                     ▼                     ▼
       ┌─────────────┐      ┌─────────────┐      ┌─────────────┐
       │   MongoDB   │      │ AI Services │      │  Cloudinary │
       │ Health Data │      │ AI Chat &   │      │   Medical   │
       │ & Records   │      │ Extraction  │      │  Documents  │
       └─────────────┘      └─────────────┘      └─────────────┘
                                    │
                                    ▼
                             ┌─────────────┐
                             │  Razorpay   │
                             │  Payments   │
                             └─────────────┘
```

### Core Application Flow
```
Patient
   │
   ├── Book Appointment
   │       │
   │       └── Razorpay Payment
   │
   └── Consultation
           │
           ├── Add Consultation Details
           ├── Add Diagnosis
           ├── Add Medicines
           ├── Add Notes
           │
           └── Upload Medical Document
                    │
                    ▼
               AI Text Extraction
                    │
                    ▼
              Structured Medical Data
                    │
              ┌─────┴─────┐
              ▼           ▼
       Document-Level   Consultation-Level
          AI Chat          AI Chat
```
---

## 🧰 Tech Stack

### Frontend

- React.js
- JavaScript (ES6+)
- HTML5 / CSS3
- Axios
- Responsive UI

### Backend

- Node.js
- Express.js
- REST APIs
- JWT Authentication
- Role-Based Authorization
- Razorpay Node SDK
- AI Integration
- Medical Document Processing

### Database

- MongoDB Atlas


### AI & Document Processing

- AI-powered document text extraction
- Structured medical-report processing
- Document-level contextual question answering
- Consultation-level contextual question answering

### Storage & Deployment

- Frontend: Vercel
- Backend: Render
- Medical document storage: Cloudinary
- Database: MongoDB

  ---

## 📂 Project Structure
```text
MedThrive360/
│
├── admin/                         # Admin dashboard
│
├── backend/                       # Server, APIs & database logic
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── services/
│   └── config/
│
├── frontend/                      # React client
│   ├── components/
│   ├── pages/
│   ├── context/
│   └── services/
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

###2️⃣ Backend Setup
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

# AI / Document Processing Configuration
AI_API_KEY=your_ai_api_key

# File Storage Configuration
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```


###3️⃣ Frontend Setup
```bash
cd frontend
npm install
npm run dev
```


## 🔗 Sample API Endpoints
| Method | Endpoint                           | Description                |
| ------ | ---------------------------------- | -------------------------- |
| POST   | `/api/auth/login`                  | User login                 |
| POST   | `/api/auth/register`               | User registration          |
| GET    | `/api/doctors`                     | Get all doctors            |
| POST   | `/api/appointments`                | Book appointment           |
| POST   | `/api/payments/verify`             | Verify Razorpay payment    |
| POST   | `/api/consultations`               | Create consultation        |
| GET    | `/api/consultations/:id`           | Get consultation details   |
| POST   | `/api/consultations/:id/documents` | Upload medical document    |
| POST   | `/api/consultations/:id/chat`      | Consultation-level AI chat |
| POST   | `/api/documents/:id/chat`          | Document-level AI chat     |



---
## 🔐 Security

MedThrive360 uses several mechanisms to protect user and healthcare-related information:

- JWT-based authentication
- Role-based authorization
- Protected API routes
- Environment-based secret management
- Backend-side payment verification
- Secure handling of medical documents
- Separation of frontend and backend responsibilities
- No storage of card or UPI payment credentials on the application server

---

## 🔮 Future Enhancements

- Appointment cancellation and automated refunds
- Email / SMS / push notifications
- Doctor ratings and reviews
- Prescription management
- Telemedicine / video consultations
- Advanced health analytics
- Improved medical-record interoperability
- Additional AI-powered healthcare assistance
- Enhanced document and report visualization

---

## 🤝 Contributing

Contributions are welcome.

Fork the repository, create a new branch, commit your changes, and open a pull request.

---

## 👨‍💻 Author

**Ram Teja Soma**

Full-Stack Developer

GitHub: [RamTejaSoma](https://github.com/RamTejaSoma)
---
