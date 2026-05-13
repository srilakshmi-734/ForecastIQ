# ForecastIQ – AI Sales Forecasting Platform

Production-style AI forecasting platform with FastAPI, React, XGBoost, Prophet, ARIMA, and LSTM featuring automated model selection, REST APIs, and interactive analytics dashboards.

ForecastIQ is a production-ready, full-stack AI-powered time series forecasting web application designed to predict the next 8 weeks of sales across multiple states using historical sales data.

The platform trains and compares multiple forecasting models including ARIMA, Prophet, XGBoost, and LSTM, and automatically selects the best-performing model using RMSE, MAE, and MAPE evaluation metrics.

The application combines machine learning, REST APIs, and interactive analytics dashboards to simulate a real-world enterprise forecasting system.

---

# Features

- Automated data preprocessing and feature engineering
- Multi-model forecasting pipeline
- Automated best-model selection
- Forecast confidence interval visualization
- Interactive analytics dashboard
- Model comparison analytics
- API Playground for endpoint testing
- Swagger/OpenAPI documentation
- CSV forecast export
- Dark/Light mode support
- Responsive glassmorphism UI
- Production-style modular architecture

---

# Tech Stack

## Backend

- Python
- FastAPI
- Pandas
- NumPy
- Scikit-learn
- Statsmodels
- Prophet
- XGBoost
- TensorFlow/Keras

## Frontend

- React 19
- Vite
- TailwindCSS v4
- Recharts
- Framer Motion
- Lucide React

## Storage

- Lightweight file-based storage
- `backend/data/`
- `backend/models/`
- `backend/outputs/`

---

# Project Structure

```text
ForecastIQ/
├── backend/
│   ├── data/                 # Dataset files
│   ├── models/               # Saved ML models (.pkl, .h5)
│   ├── outputs/              # Forecast outputs (.json, .csv)
│   ├── routes/               # FastAPI endpoints
│   ├── services/             # Data processing & ML logic
│   ├── utils/                # Helper functions
│   ├── main.py               # FastAPI application entry point
│   └── requirements.txt      # Python dependencies
│
├── frontend/
│   ├── src/
│   │   ├── components/       # Reusable React components
│   │   ├── context/          # Theme & Toast contexts
│   │   ├── pages/            # Dashboard pages
│   │   ├── App.jsx           # Routing
│   │   ├── main.jsx          # Entry point
│   │   └── index.css         # TailwindCSS styles
│   │
│   ├── package.json
│   └── vite.config.js
│
├── docs/
└── README.md
```

---

# Running Locally

## Backend Setup

Install backend dependencies:

```bash
pip install -r backend/requirements.txt
```

Start FastAPI server:

```bash
uvicorn backend.main:app --reload --port 8000
```

Backend URL:

```text
http://localhost:8000
```

Swagger Docs:

```text
http://localhost:8000/docs
```

---

## Frontend Setup

Navigate to frontend:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Run Vite development server:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

---

# Usage Guide

## Login

Use the default login page to access the dashboard.

## Data Pipeline

Navigate to the **Pipeline** page and click:

```text
Run Full Pipeline
```

to:
- preprocess data
- engineer features
- train forecasting models
- evaluate metrics
- select the best model

> Note: LSTM and Prophet training may take several minutes depending on system performance.

## Dashboard

View:
- forecasting KPIs
- model distribution
- performance summaries
- analytics charts

## Forecast Page

Visualize:
- 8-week predictions
- historical vs forecast trends
- confidence intervals
- state-wise forecasts

## Compare Page

Compare:
- RMSE
- MAE
- MAPE
- model performance across all forecasting approaches

---

# Forecasting Models

- ARIMA / SARIMA
- Facebook Prophet
- XGBoost
- LSTM Neural Networks

---

# Key Features

- Automated best-model selection
- Forecast confidence intervals
- Model caching
- CSV forecast export
- Interactive dashboards
- REST API architecture
- Swagger/OpenAPI support
- Real-time workflow visualization
- Responsive enterprise UI/UX

---

# Documentation

Detailed project documentation and implementation report:

Project Documentation: https://docs.google.com/document/d/1AlMOCi3dlAXOd-XVJB_y7mNNFCbFpfTyPN-SlHomIvk/edit?usp=sharing

---

# Future Improvements

- Cloud deployment
- Authentication system
- Real-time streaming forecasts
- Distributed model training
- Hyperparameter optimization
- Advanced transformer forecasting models

---

# Author

Sri Lakshmi

---

# License

This project was developed for educational and assessment purposes.
