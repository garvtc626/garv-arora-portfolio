# Garv Arora | Personal Portfolio

A responsive personal portfolio website built to showcase my skills, projects, education, and software development journey.

🌐 **Live Website:** https://garv-arora-portfolio-1.onrender.com

---

## Website Preview

### 1. Homepage
![Portfolio Homepage](assets/Portfolio-homepage.png)

### 2. About Page
![Portfolio About Page](assets/Portfolio-aboutpage.png)

### 3. Skills Section
![Portfolio Skills](assets/Portfolio-skills%20page.png)

### 4. Projects Section
![Portfolio Projects](assets/Portfolio-githubpage.png)

### 5. Contact Section
![Portfolio Contact](assets/Portfolio-contactpage.png)

---

## About the Project

This project is my personal developer portfolio. It provides information about my technical skills, academic background, projects, and contact details.

It also includes a backend-powered contact form and a secure admin dashboard for managing submitted messages.

## Features

- Responsive personal portfolio website
- About, Skills, Projects, and Contact sections
- Resume download
- Contact form with input validation
- Backend API integration
- MongoDB database for storing contact messages
- Admin login with JWT authentication
- Protected admin dashboard
- View, search, filter, sort, edit, and delete contact messages
- Light/Dark mode and interactive frontend features

## Tech Stack

| Area | Technologies |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Python, FastAPI |
| Database | MongoDB Atlas |
| Authentication | JWT |
| Deployment | Render |
| Version Control | Git and GitHub |

## Project Structure

```text
garv-arora-portfolio/
│
├── assets/
│   ├── favicon.svg
│   ├── Garv_Arora_Resume.pdf
│   ├── Portfolio-homepage.png
│   ├── Portfolio-aboutpage.png
│   ├── Portfolio-skills page.png
│   ├── Portfolio-githubpage.png
│   └── Portfolio-contactpage.png
│
├── backend/
│   ├── main.py
│   ├── database.py
│   ├── requirements.txt
│   └── .env
│
├── index.html
├── style.css
├── script.js
│
├── admin.html
├── admin.css
├── admin.js
│
├── login.html
├── login.css
├── login.js
│
└── .gitignore
```

*Note: The `.env` file contains private configuration and should never be committed to GitHub.*

## Running Locally

### 1. Clone the repository

```bash
git clone https://github.com/garvtc626/garv-arora-portfolio.git
cd garv-arora-portfolio
```

### 2. Start the frontend

Open `index.html` using VS Code Live Server.

### 3. Configure the backend

Navigate to the backend directory:

```bash
cd backend
```

Create and activate a virtual environment:

```bash
python -m venv venv
```

Windows:

```powershell
.\venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file with your own MongoDB connection string and required backend configuration.

### 4. Start the FastAPI server

```bash
uvicorn main:app --reload
```

Backend API documentation:

http://127.0.0.1:8000/docs

## Deployment

The frontend and backend are deployed separately using Render.

- **Frontend:** https://garv-arora-portfolio-1.onrender.com
- **Backend:** https://garv-arora-portfolio.onrender.com

## Developer

**Garv Arora**

B.Tech Computer Science and Engineering  
Vellore Institute of Technology (VIT), Vellore

- GitHub: https://github.com/garvtc626
- LinkedIn: https://www.linkedin.com/in/garv-arora-0269523a0/
- Portfolio: https://garv-arora-portfolio-1.onrender.com

---

⭐ If you find this project interesting, feel free to explore the repository!
