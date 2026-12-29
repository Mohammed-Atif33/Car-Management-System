# AutoHub – Car Management System

A full-stack car catalogue and management application built using **Java, Spring Boot, MySQL, HTML, CSS, and JavaScript**. AutoHub allows users to explore available cars while providing administrators with a secure dashboard to manage car inventory.

## Features

### Public User
- Browse available cars with images, prices, and descriptions.
- Search cars by name or brand.
- Filter cars by city.
- View detailed car information.
- Check car stock availability.
- Visit the official manufacturer's website.

### Admin Dashboard
- Secure admin login using JWT authentication.
- Add new cars to the catalogue.
- Update existing car information.
- Delete cars from inventory.
- Create and manage cities.
- Assign cars to multiple cities.
- Upload car images using Cloudinary.
- View inventory statistics.

### Security
- Spring Security integration.
- JWT-based authentication.
- BCrypt password hashing.
- Protected admin operations.
- Public access to car and city listings.
- Unauthorized requests are restricted.

## Tech Stack

| Technology | Purpose |
|---|---|
| Java 21 | Backend programming |
| Spring Boot 4.1.3 | Backend framework |
| Spring Data JPA | Database operations |
| Spring Security | Authentication and authorization |
| JWT | Token-based authentication |
| MySQL | Database |
| Hibernate | ORM |
| HTML5 | Frontend structure |
| CSS3 | Styling and responsive UI |
| JavaScript | Frontend functionality |
| Cloudinary | Image storage |
| Maven | Dependency management and build |

## Project Structure

```text
autohub/
├── src/
│   └── main/
│       ├── java/com/autohub/autohub/
│       │   ├── controller/
│       │   ├── service/
│       │   ├── repository/
│       │   ├── entity/
│       │   ├── config/
│       │   └── security/
│       │
│       └── resources/
│           ├── static/
│           │   ├── css/
│           │   │   └── style.css
│           │   ├── js/
│           │   │   └── app.js
│           │   ├── index.html
│           │   ├── car-details.html
│           │   ├── admin-login.html
│           │   └── admin-dashboard.html
│           │
│           └── application.properties
│
├── Dockerfile
├── pom.xml
├── mvnw
├── mvnw.cmd
└── README.md
```

## Public screnshot's
<img width="960" height="530" alt="image" src="https://github.com/user-attachments/assets/65ff412e-622f-4718-9e8e-2941b0c0711b" />
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/ff3279e8-397a-4090-a0a2-810eb9aaf833" />

## Admin login screnshot's
<img width="959" height="510" alt="image" src="https://github.com/user-attachments/assets/1442ce9d-825b-4bb6-9726-ac81b1fe1b3b" />
<img width="960" height="540" alt="image" src="https://github.com/user-attachments/assets/eb27e42e-f58b-4bfe-86d4-efac2434d49f" />


## Prerequisites

Before running AutoHub, install:

- Java JDK 21
- MySQL Server
- MySQL Workbench (optional)
- IntelliJ IDEA or VS Code
- Git

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Mohammed-Atif33/Car-Management-System.git
```

### 2. Navigate to the project

```bash
cd Car-Management-System
```

### 3. Create the MySQL database

Open MySQL Workbench and execute:

```sql
CREATE DATABASE autohub_db;
```

### 4. Configure environment variables

Configure the following environment variables before running the application:

| Variable | Description |
|---|---|
| AUTOHUB_DB_URL | MySQL JDBC connection URL |
| AUTOHUB_DB_USERNAME | MySQL username |
| AUTOHUB_DB_PASSWORD | MySQL password |
| AUTOHUB_ADMIN_USERNAME | Admin username |
| AUTOHUB_ADMIN_PASSWORD | Admin password |
| AUTOHUB_JWT_SECRET | JWT signing secret |
| CLOUDINARY_CLOUD_NAME | Cloudinary cloud name |
| CLOUDINARY_API_KEY | Cloudinary API key |
| CLOUDINARY_API_SECRET | Cloudinary API secret |

Example local database URL:

```text
jdbc:mysql://localhost:3306/autohub_db
```

### 5. Build the application

On Windows:

```powershell
.\mvnw.cmd clean package -DskipTests
```

### 6. Run the application

```powershell
.\mvnw.cmd spring-boot:run
```

### 7. Open AutoHub

Visit:

```text
http://localhost:8080
```

Admin login:

```text
http://localhost:8080/admin-login.html
```

## API Endpoints

### Public APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/cars` | Get all cars |
| GET | `/api/cars/{id}` | Get car by ID |
| GET | `/api/cars/city/{cityId}` | Get cars by city |
| GET | `/api/cities` | Get all cities |

### Admin APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/login` | Admin login |
| POST | `/api/cars` | Add a car |
| PUT | `/api/cars/{id}` | Update a car |
| DELETE | `/api/cars/{id}` | Delete a car |
| PUT | `/api/cars/{id}/cities` | Assign cities to a car |
| POST | `/api/cities` | Create a city |
| POST | `/api/upload/image` | Upload a car image |

Admin endpoints require valid JWT authentication where configured.

## Image Management

AutoHub uses Cloudinary for car image storage.

- Images are uploaded through the admin dashboard.
- Cloudinary stores the images.
- The returned image URL is saved in the MySQL database.
- The frontend displays images using the stored URLs.

## Current Project Status

- [x] Spring Boot backend
- [x] MySQL database integration
- [x] Car CRUD operations
- [x] City management
- [x] JWT authentication
- [x] Spring Security configuration
- [x] Cloudinary image upload
- [x] Responsive frontend
- [x] Admin dashboard
- [x] Sample car and city data
- [x] Dockerfile preparation
- [ ] Production database configuration
- [ ] Cloud deployment

**Current status:** Local development and functionality completed. Production deployment is planned for a future stage.

## Future Improvements

- Deploy the application to a cloud platform.
- Configure a production database.
- Add pagination and advanced filtering.
- Add automated integration tests.
- Improve monitoring and logging.

## Author

**Mohammed Atif Samad Shaikh**

GitHub: [Mohammed-Atif33](https://github.com/Mohammed-Atif33)

---

If you find this project useful, feel free to explore the repository and share your feedback.

**AutoHub – Explore Cars. Manage Inventory. Drive Smarter.**
