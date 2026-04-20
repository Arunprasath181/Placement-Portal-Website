# 🎓 Placement Portal

Developed by **Arunprasath181** (arunprasathb36@gmail.com)

A comprehensive, full-stack solution for managing college placements. This platform connects students with job opportunities while providing administrators with robust tools to manage job postings, student profiles, and applications.

---

## 🚀 Overview

The **Placement Portal** is built using a modern tech stack ensuring scalability, security, and a seamless user experience. It features a robust **Spring Boot** backend for business logic and a dynamic **React + Vite** frontend for a responsive interface.

### Key Pillars
- **Admin Excellence**: Streamlined management of students, jobs, and application tracking.
- **Student Empowerment**: Easy job browsing, profile management, and one-click applications.
- **Data-Driven**: Export applications to CSV for offline analysis and reporting.
- **Secure by Design**: JWT-based authentication with role-based access control (RBAC).

---

## 🛠️ Technology Stack

### Backend
- **Framework**: Spring Boot 3.2.1 (Java 17)
- **Security**: Spring Security + JWT (JSON Web Tokens)
- **Database**: PostgreSQL
- **ORM**: Spring Data JPA / Hibernate
- **Email**: Spring Boot Mail (SMTP)
- **Validation**: Hibernate Validator

### Frontend
- **Library**: React 18
- **Build Tool**: Vite
- **Styling**: Vanilla CSS / Responsive Design
- **API Client**: Axios

---

## ✨ Features

### 👨‍💼 Administrator Portal
- **Dashboard**: High-level overview of placement activity.
- **Student Management**: Create, update, and manage student credentials and profiles.
- **Job Engine**: Create jobs with **custom application fields** (URLs, Textareas, etc.).
- **Application Tracking**: View applications by job and export candidate data to **CSV**.
- **System Control**: Toggle job visibility and manage application deadlines.

### 🎓 Student Portal
- **Personalized Profile**: Manage academic details (CGPA, Department, Year).
- **Job Discovery**: Browse active job listings with detailed eligibility criteria.
- **Smart Applications**: Apply to jobs with dynamic forms; prevention of duplicate applications.
- **Real-time Feedback**: Email notifications on successful application submission.
- **Tracking**: Keep track of application status in one place.

---

## 📂 Project Structure

```text
placementportal/
├── frontend/                # React Vite Application
│   ├── src/                 # Component logic & styles
│   └── index.html           # Root HTML
├── src/                     # Spring Boot Backend
│   ├── main/java/           # Java source code
│   │   └── com/placement/portal/
│   │       ├── config/      # Security & JWT configuration
│   │       ├── controller/  # REST API Endpoints
│   │       ├── entity/      # Database models
│   │       ├── service/     # Business logic
│   │       └── dto/         # Request/Response objects
│   └── main/resources/      # Configuration (application.properties)
├── pom.xml                  # Maven dependencies
└── .gitignore               # Root git ignore
```

---

## ⚙️ Setup & Installation

### 1. Prerequisites
- **Java 17+**
- **Node.js** (v18+)
- **PostgreSQL**
- **Maven**

### 2. Database Setup
1. Create a database named `placement_portal`.
2. Update `src/main/resources/application.properties` with your credentials:
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/placement_portal
spring.datasource.username=YOUR_USER
spring.datasource.password=YOUR_PASSWORD
```

### 3. Email Configuration (Optional)
To enable email alerts, configure SMTP settings in `application.properties`:
```properties
spring.mail.username=your-email@gmail.com
spring.mail.password=your-app-password
```

---

## 🏃‍♂️ Running the Application

### Start the Backend
```bash
# Navigate to the root directory
mvn clean install
mvn spring-boot:run
```
*API will be available at `http://localhost:8080`*

### Start the Frontend
```bash
# Navigate to the frontend directory
cd frontend
npm install
npm run dev
```
*Web app will be available at `http://localhost:5173`*

---

## 🔐 Default Credentials (First Run)

The system automatically initializes an admin account on the first startup:
- **Username**: `admin`
- **Password**: `admin123`

> [!WARNING]
> Please change the default admin password immediately after your first login for security.

---

## 🌐 API Overview

| Endpoint | Method | Role | Description |
| :--- | :--- | :--- | :--- |
| `/api/auth/login` | `POST` | Public | Authenticate and get JWT |
| `/api/admin/students` | `GET/POST` | ADMIN | Manage student accounts |
| `/api/admin/jobs` | `GET/POST` | ADMIN | Manage job listings |
| `/api/student/profile`| `GET/PUT` | STUDENT | Manage own profile |
| `/api/student/jobs` | `GET` | STUDENT | Browse active jobs |
| `/api/student/applications` | `POST` | STUDENT | Apply for a job |

---

## 📄 License
This project is licensed under the MIT License.
