# NearestDoc — AI-Powered Healthcare & Predictive Wellness Platform

NearestDoc is a full-stack healthcare platform that combines **machine-learning disease risk prediction**, **Google Gemini–powered personalized health guidance**, **multilingual voice/text wellness assistance**, **location-based doctor discovery**, **online appointment booking**, and **role-based Admin & Doctor review dashboards**.

---

## Key Features

- **Location-Based Doctor Finder** — Search for nearby clinics and doctors by city/area or browser geolocation, filter by symptoms mapped to specialities, and book directly.
- **Speciality & Doctor Directory** — Browse verified doctors across General Physician, Gynecologist, Dermatologist, Pediatricians, Neurologist, Gastroenterologist, Cardiologist, and Endocrinologist specialities.
- **ML/DL Disease Risk Prediction** — Predict risk probabilities for **Heart Disease, Diabetes, PCOS, and Stroke** using trained TensorFlow/Keras neural networks and calibrated scikit-learn Logistic Regression models served via Flask, complete with downloadable PDF prediction certificates.
- **Gemini AI Health Suggestions** — Generates structured personalized risk summaries, lifestyle recommendations, tailored dietary advice, warning signs, specialist referrals, and next steps directly from prediction results.
- **Multilingual Rural Wellness Assistant** — Expandable floating AI wellness assistant supporting **English, हिंदी (Hindi), and ಕನ್ನಡ (Kannada)** with voice input (Web Speech API) and natural yoga/lifestyle wellness guidance.
- **Appointment Booking & Payments** — Interactive day/time slot selection with Razorpay online card payment or pay-at-clinic options, plus patient appointment history.
- **Admin & Doctor Dashboards** — Separate role-authenticated Admin and Doctor portals (`admin/`) with isolated multi-tab sessions for managing doctors, tracking earnings/appointments, assigning prediction reviews to doctors, and approving/reviewing patient risk assessments.

---

## Screenshots

### Patient Portal & Doctor Discovery

| Home & Hero Banner | Find Doctors Near You |
| :---: | :---: |
| ![Home Hero](docs/screenshots/01-home-hero.jpg) | ![Find Doctors by Location](docs/screenshots/02-find-doctors-location.jpg) |

| Browse by Speciality & Top Doctors | All Doctors Directory |
| :---: | :---: |
| ![Speciality and Top Doctors](docs/screenshots/03-speciality-top-doctors.png) | ![All Doctors Directory](docs/screenshots/04-all-doctors.png) |

| Appointment Slot & Payment Selection |
| :---: |
| ![Appointment Booking](docs/screenshots/09-appointment-booking.png) |

### ML Disease Prediction & Gemini AI Suggestions

| Select Disease Model | Prediction Result & Certificate |
| :---: | :---: |
| ![Disease Selection](docs/screenshots/05-disease-prediction-select.png) | ![Prediction Result](docs/screenshots/06-disease-prediction-result.png) |

| AI Health & Wellness Summary | Dietary, Warning Signs & Specialist Guidance |
| :---: | :---: |
| ![AI Suggestions Summary](docs/screenshots/07-ai-suggestions-summary.jpg) | ![AI Suggestions Details](docs/screenshots/08-ai-suggestions-details.jpg) |

### Admin & Doctor Review Panels

| Admin Overview Dashboard | Admin Prediction Review Assignment |
| :---: | :---: |
| ![Admin Dashboard](docs/screenshots/10-admin-dashboard.png) | ![Admin Prediction Review](docs/screenshots/11-admin-prediction-review.png) |

| Doctor Prediction Review Panel | Doctor Appointments Management |
| :---: | :---: |
| ![Doctor Review Panel](docs/screenshots/12-doctor-review-panel.png) | ![Doctor Appointments](docs/screenshots/13-doctor-appointments.png) |

---

## Tech Stack

- **Frontend (`frontend/`, `admin/`)**: React 19, Vite 6, Tailwind CSS v4, React Router, Axios, Framer Motion, Recharts, jsPDF, html2canvas, React Markdown
- **Generative AI**: Google Gemini API (`@google/generative-ai`)
- **Node.js Backend (`backend/server.js`)**: Express 4, MongoDB / Mongoose 8, JWT authentication, bcrypt/bcryptjs, Helmet, Express Rate Limit, Multer, Cloudinary, Razorpay, Nodemailer
- **Python ML Microservice (`backend/server.py`)**: Flask, Flask-CORS, TensorFlow / Keras, scikit-learn, imbalanced-learn, NumPy, Pandas, Joblib

---

## Machine Learning & Deep Learning Models

Models are loaded and served from `backend/server.py`:

- **TensorFlow / Keras Neural Networks (`backend/predictionModel/h5Model/`)**:
  - `heart_disease_model_v2.h5` — Heart Disease risk prediction
  - `diabetes_model.h5` — Diabetes risk prediction
  - `pcos_modelV2.h5` — PCOS risk prediction
  - `stroke_model_classweight.h5` — Class-weighted Stroke risk prediction
- **scikit-learn Calibrated Classifiers (`backend/Logistic_PredictionModels/models/`)**:
  - `logreg_diabetes_model.pkl` — Calibrated Logistic Regression for Diabetes
  - `logreg_heart_calibrated.pkl` — Calibrated Logistic Regression for Heart Disease
- **Feature Preprocessing**: Fitted `StandardScaler` / column transformers stored in `backend/predictionModel/scalers/`.

---

## Project Structure

```text
nearest-doctor/
├── admin/                  # Admin & Doctor React dashboard panel (Vite port 5174)
├── backend/
│   ├── config/             # MongoDB & Cloudinary configuration
│   ├── controllers/        # Auth, doctor, appointment, payment, prediction review logic
│   ├── middlewares/        # Role-based JWT auth & Multer upload middleware
│   ├── models/             # Mongoose schemas
│   ├── predictionModel/    # Keras .h5 models, datasets, training scripts & scalers
│   ├── Logistic_PredictionModels/ # Calibrated Logistic Regression models
│   ├── routes/             # Express API routes
│   ├── server.js           # Node.js Express API server (port 4000)
│   └── server.py           # Flask ML inference server (port 5000)
├── docs/screenshots/       # Application screenshots
├── frontend/               # Patient-facing React web app (Vite port 5173)
└── package.json            # Root scripts to install, build, and run all services
```

---

## Getting Started

### Prerequisites

- **Node.js** 18+ and **npm**
- **Python** 3.10+
- **MongoDB** (local instance or MongoDB Atlas URI)
- API credentials for **Google Gemini**, **Cloudinary**, and **Razorpay** (for card payments)

### 1. Clone the Repository

```bash
git clone https://github.com/shirinhegde1/NearestDoc.git
cd NearestDoc
```

### 2. Configure Environment Variables

Create `.env` files from the provided templates before running the servers:

- `backend/.env` (copy from `backend/.env.example`):

```env
MONGO_URI=mongodb://localhost:27017/nearestdoc
ADMIN_EMAIL=admin@nearestdoc.com
ADMIN_PASSWORD=your_admin_password
JWT_SECRET=your_jwt_secret_key
ADMIN_JWT_SECRET=your_admin_jwt_secret_key
DOCTOR_JWT_SECRET=your_doctor_jwt_secret_key
CLOUDINARY_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_SECRET_KEY=your_cloudinary_secret_key
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_email_app_password
RAZORPAY_ID=your_razorpay_id
RAZORPAY_SECRET=your_razorpay_secret
GEMINI_API_KEY=your_gemini_api_key_here
PORT=4000
```

- `frontend/.env` and `admin/.env` (copy from `frontend/.env.example` / `admin/.env.example`):

```env
VITE_BACKEND_URL=http://localhost:4000
VITE_GEMINI_API_KEY=your_gemini_api_key_here
VITE_GEMINI_MODEL=gemini-1.5-flash
```

### 3. Install Dependencies

```bash
npm run setup
```

Or install Python dependencies separately:

```bash
pip install -r backend/requirements.txt
```

### 4. Run All Services in Development

```bash
npm run dev
```

This starts:
- **Patient Frontend**: `http://localhost:5173`
- **Admin & Doctor Panel**: `http://localhost:5174`
- **Node.js API Server**: `http://localhost:4000`
- **Flask ML Inference Server**: `http://localhost:5000`
