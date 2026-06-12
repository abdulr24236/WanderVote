<div align="center">

# 🌍 WanderVote

### Group trip planning — without the chaos.

WanderVote is a full-stack web application that makes organizing group trips effortless. From destination voting to package selection, everything your group needs is in one place.

[![Java](https://img.shields.io/badge/Java-17-orange?style=flat-square)](https://www.java.com)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3-brightgreen?style=flat-square)](https://spring.io/projects/spring-boot)
[![SQL Server](https://img.shields.io/badge/SQL%20Server-2022-blue?style=flat-square)](https://www.microsoft.com/sql-server)
[![License: MIT](https://img.shields.io/badge/License-MIT-purple?style=flat-square)](LICENSE)

</div>

---

## 📸 Screenshots

| Login | Sign Up |
|-------|---------|
| ![Login](screenshots/login.png) | ![Sign Up](screenshots/signup.png) |

| Trip Manager Dashboard | Admin Dashboard |
|------------------------|-----------------|
| ![Trip Manager](screenshots/Manager_dashboard.png) | ![Admin](screenshots/Admin_dashboard.png) |

| Trip Management | Traveler Dashboard |
|-----------------|-------------------|
| ![Trip Management](screenshots/TripManagement.png) | ![Traveler](screenshots/Traveler.png) |

| Submit Preferences | Destination Selection |
|--------------------|-----------------------|
| ![Preferences](screenshots/Preferences.png) | ![Destinations](screenshots/DestinationSelection.png) |

| Live Voting | Trip Forum |
|-------------|------------|
| ![Live Voting](screenshots/LiveVoting.png) | ![Trip Forum](screenshots/TripForum.png) |

---

## ✨ Features

### 🔐 Authentication & Role Management
- Secure signup and login with **BCrypt password hashing**
- Three role-based portals: **Traveler**, **Trip Manager**, and **Admin**
- Trip Manager accounts require admin approval before activation
- Role guard on every dashboard — users can only access their own portal
- Auto-migration of legacy plain-text passwords to BCrypt on first login

### 🛡️ Admin Portal
- Approve or reject Trip Manager registrations
- Approve or reject trip creation requests
- View and manage all users and trips across the platform
- Mark trips as completed

### 🗂️ Trip Manager Portal
- Create trips with full server-side and client-side validation
- Departure city locked to **Lahore** as the fixed starting point
- Date validation — return date must be after departure date
- Add and remove participants by email
- Move trips through lifecycle: `Draft → Voting → Confirmed → Completed`
- View trip history with status breakdown
- One active trip per manager at a time (enforced)

### 🧳 Traveler Portal
- Browse and join open trips via notifications
- Submit travel preferences (budget range, duration, preferred activities)
- Vote on AI-recommended destinations
- Track personal expenses per trip
- Receive real-time notifications (trip created, voting open, trip confirmed)
- Leave trips before confirmation
- Submit reviews for completed trips

### 🤖 Smart Recommendation Engine
Scores destinations based on the group's collective preferences:
- Average budget range
- Preferred weather type (inferred from activity choices)
- Travel distance from Lahore
- Preferred trip duration
- Destination rating

Returns the **top 6 recommended destinations** ranked by score.

### 📦 Package Generation
Auto-generates **3 pricing tiers** per trip:

| Tier | Transport | Hotel |
|------|-----------|-------|
| Budget | Standard Bus | Budget Hotel |
| Standard | AC Bus | Standard Hotel |
| Premium | Private Van | Premium Hotel |

Each package calculates total cost per person based on distance, nights, and hotel rates.

### 🗳️ Voting System
- Travelers vote on recommended destinations
- **60% consensus threshold** required to confirm a trip
- Up to **3 voting reruns** if threshold not met
- Trip auto-cancelled if no consensus after max reruns
- Live vote count visible to Trip Manager

### 🔔 Notifications
- Automatic notifications on key trip events
- Mark as read support
- Auto-cleanup of notifications older than 30 days (Spring `@Scheduled`)

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend | Java 17, Spring Boot 3 |
| Database | Microsoft SQL Server |
| ORM | Spring Data JPA / Hibernate |
| Security | Spring Security, BCrypt |
| Scheduling | Spring `@Scheduled` |

---

## 📁 Project Structure

```
WanderVote/
├── screenshots/                          # UI screenshots
├── css/
│   ├── style.css                         # Main dashboard styles
│   └── auth.css                          # Login/signup styles
├── js/
│   ├── dashboard.js                      # Trip Manager logic
│   └── auth.js                           # Auth logic
├── LOGIN.html
├── signup.html
├── dashboard.html                        # Trip Manager dashboard
├── traveler_dashboard.html
├── admin_dashboard.html
├── voting.html
├── history.html
├── confirmation.html
└── trip-backend/
    └── src/main/java/com/trip/trip_backend/
        ├── controller/                   # REST API controllers
        ├── service/                      # Business logic
        ├── model/                        # JPA entities
        ├── repository/                   # Spring Data repositories
        └── config/                       # Security configuration
```

---

## ⚙️ Getting Started

### Prerequisites
- Java 17+
- Maven
- Microsoft SQL Server
- Any modern browser

### Backend Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/abdulr24236/WanderVote.git
   cd WanderVote/trip-backend
   ```

2. **Create the database:**
   ```sql
   CREATE DATABASE trip_db;
   ```

3. **Create `src/main/resources/application.properties`:**
   ```properties
   spring.application.name=trip-backend
   spring.datasource.url=jdbc:sqlserver://localhost:1433;databaseName=trip_db;encrypt=true;trustServerCertificate=true
   spring.datasource.username=YOUR_DB_USERNAME
   spring.datasource.password=YOUR_DB_PASSWORD
   spring.datasource.driver-class-name=com.microsoft.sqlserver.jdbc.SQLServerDriver
   spring.jpa.hibernate.ddl-auto=update
   spring.jpa.show-sql=true
   ```

4. **Run the application:**
   ```bash
   mvn spring-boot:run
   ```
   Backend starts on `http://localhost:8080`

5. **Create the admin account** directly in the database:
   ```sql
   INSERT INTO users (full_name, email, password, role, user_status, phone_number, cnic_number, gender, created_at)
   VALUES ('Admin', 'admin@wandervote.com', 'YOUR_BCRYPT_HASH', 'ADMIN', 'ACTIVE', '03000000000', '00000-0000000-0', 'MALE', GETDATE());
   ```
   Generate a bcrypt hash at [bcrypt-generator.com](https://bcrypt-generator.com).

### Frontend Setup

No build step needed. Open `LOGIN.html` in a browser, or serve with:
```bash
npx serve .
```

Make sure the backend is running on `http://localhost:8080` first.

---

## 🔌 API Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/signup` | Register a new user |
| POST | `/auth/login` | Login |
| POST | `/trips/create` | Create a new trip |
| GET | `/trips/manager/{userId}` | Get manager's trips |
| PUT | `/trips/{tripId}/edit` | Edit trip details |
| POST | `/participants/add-by-email` | Add participant |
| POST | `/preferences/submit` | Submit travel preferences |
| GET | `/recommendations/{tripId}` | Get scored destination list |
| POST | `/voting/cast` | Cast a vote |
| GET | `/voting/rerun/{tripId}` | Handle rerun or confirm trip |
| POST | `/packages/generate` | Generate packages |
| GET | `/notifications/user/{userId}` | Get notifications |
| POST | `/expenses/add` | Log an expense |
| POST | `/reviews/submit` | Submit a review |
| GET | `/admin/pending-managers` | Pending manager approvals |
| GET | `/admin/pending-trips` | Pending trip approvals |

---

## 🔐 Security

- Passwords hashed with **BCrypt** before storage
- Password field marked `WRITE_ONLY` — never returned in API responses
- Existing plain-text passwords auto-migrated to BCrypt on first login
- Role validation enforced on every dashboard page load
- CSRF disabled for stateless REST API

---

## 👥 Authors

**Abdul Rehman**
[![GitHub](https://img.shields.io/badge/GitHub-abdulr24236-black?style=flat-square&logo=github)](https://github.com/abdulr24236)

**Muhammad Ayub Butt**
[![GitHub](https://img.shields.io/badge/GitHub-Muhammad--Ayub--Butt-black?style=flat-square&logo=github)](https://github.com/Muhammad-Ayub-Butt)

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
