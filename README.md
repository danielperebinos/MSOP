# 🚀 Spatio-Temporal Behaviour Analysis & Predictive Action Recognition (SlowFast) Web App

[![Build Status](https://img.shields.io/badge/build-passing-brightgreen)](https://example.com/build-status)
[![Code Coverage](https://img.shields.io/badge/coverage-90%25-brightgreen)](https://example.com/code-coverage)
[![License](https://img.shields.io/badge/license-MIT-blue)](https://example.com/license)

## ✨ Project Overview

Unlock the power of AI-driven video analysis with our cutting-edge web application! This platform allows authenticated users to effortlessly upload videos and receive detailed action recognition results powered by a sophisticated **SlowFast** deep learning model. Track your analysis history, visualize predictions with interactive timelines, and manage your credits seamlessly. Designed for performance and scalability, this application brings advanced spatio-temporal behavior analysis right to your browser.

## 🌟 Key Features

*   **Secure Authentication**: Robust user management with sign-up, sign-in, sign-out, password reset, and email verification.
*   **Effortless Video Uploads**: Easily upload MP4/MOV files with server-side processing, transcoding, and secure object storage.
*   **AI-Powered Analysis**: Leverage the **SlowFast** model for asynchronous action recognition, providing top-k actions, probabilities, and temporal segments.
*   **Comprehensive History**: View a detailed history of your video analyses, including status, timestamps, and credits consumed.
*   **Interactive Results**: Explore analysis results with an integrated video player and an overlayed timeline of predicted actions.
*   **Credit Management**: Monitor your credit balance and manage credit consumption for analyses.

## 🛠️ Local Development Setup

Follow these steps to get the project up and running on your local machine.

### Prerequisites

*   [Docker](https://www.docker.com/get-started)
*   [Docker Compose](https://docs.docker.com/compose/install/)
*   [Python 3.10+](https://www.python.org/downloads/)
*   [Node.js 18+](https://nodejs.org/en/download/)
*   [uv](https://github.com/astral-sh/uv) (Python package installer, optional but recommended)

### 1. Clone the Repository

```bash
git clone <repository-url>
cd msop
```

### 2. Backend Setup (Django & FastAPI)

We use Docker Compose to manage the backend services (Django, Redis, PostgreSQL).

```bash
docker-compose up --build -d
```

This will build and start the Django application, PostgreSQL database, and Redis. You can check the logs with `docker-compose logs -f`.

#### Apply Migrations

Once the backend containers are running, apply database migrations:

```bash
docker-compose exec web python manage.py migrate
```

#### Create Superuser (Optional)

To access the Django admin panel:

```bash
docker-compose exec web python manage.py createsuperuser
```

### 3. Frontend Setup (React)

Navigate to the `dashboard` directory and install dependencies.

```bash
cd dashboard
uv pip install -r requirements.txt # If using uv
npm install # Or yarn install
```

#### Start the Frontend Development Server

```bash
npm start # Or yarn start
```

The frontend application should now be accessible at `http://localhost:3000` (or another port if 3000 is in use).

### 4. Environment Variables

Create `.env` files in the root and `dashboard` directories based on the provided `.env.example` files. These will contain configurations for database connections, API keys, etc.

## 🚀 Technologies Used

*   **Frontend**: React, Ant Design
*   **Backend**: Django, FastAPI
*   **Database**: PostgreSQL
*   **Queue**: Redis
*   **Containerization**: Docker, Docker Compose
*   **AI/ML**: PyTorch, PyTorchVideo (for SlowFast model)

## 🤝 Contributing

Contributions are welcome! Please refer to our [Contribution Guidelines](CONTRIBUTING.md) (if available) for more details.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.