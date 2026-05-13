# ForecastIQ - AI Sales Forecasting Platform

ForecastIQ is a production-ready, full-stack AI-powered time series forecasting web application. It predicts the next 8 weeks of sales for different states using historical sales data by training multiple models (ARIMA, Prophet, XGBoost, LSTM) and automatically selecting the best one based on performance metrics (RMSE, MAE, MAPE).

## Features

- **Automated Data Pipeline**: Loads, cleans, and engineers features (lag, rolling, calendar) from sales data.
- **AutoML Capabilities**: Trains multiple models (ARIMA, Prophet, XGBoost, LSTM) and selects the best performing one.
- **Enterprise Dashboard**: Modern glassmorphism UI with interactive charts (Recharts) and Framer Motion animations.
- **Model Comparison**: View and compare model performances with detailed metrics.
- **API Playground**: Test FastAPI endpoints directly from the UI.
- **Dark/Light Mode**: Fully responsive theme support.

## Architecture

- **Backend**: Python, FastAPI, Pandas, Scikit-learn, XGBoost, Prophet, TensorFlow/Keras.
- **Frontend**: React 19, Vite, TailwindCSS v4, Recharts, Framer Motion, Lucide React.
- **Storage**: Lightweight file-based storage (`backend/data/`, `backend/models/`, `backend/outputs/`).

## Project Structure

```text
QuikHyre/
├── backend/
│   ├── data/                 # Place sales_data.csv here
│   ├── models/               # Saved ML models (.pkl, .h5)
│   ├── outputs/              # Forecast outputs (.json)
│   ├── routes/               # FastAPI endpoints
│   ├── services/             # Data processing and ML logic
│   ├── utils/                # Helper functions
│   ├── main.py               # FastAPI application entry point
│   └── requirements.txt      # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── components/       # Reusable React components
│   │   ├── context/          # React contexts (Theme, Toast)
│   │   ├── pages/            # Page components
│   │   ├── App.jsx           # Routing
│   │   ├── main.jsx          # Entry point
│   │   └── index.css         # TailwindCSS styles
│   ├── package.json          # Node dependencies
│   └── vite.config.js        # Vite & Tailwind configuration
└── README.md
```

## Running Locally

### Backend Setup

1. Open a terminal and navigate to the root directory.
2. Install Python dependencies:
   ```bash
   pip install -r backend/requirements.txt
   ```
3. Start the FastAPI server:
   ```bash
   uvicorn backend.main:app --reload --port 8000
   ```
   *The backend will be available at http://localhost:8000*

### Frontend Setup

1. Open a new terminal and navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Start the Vite development server (dependencies are already installed):
   ```bash
   npm run dev
   ```
   *The frontend will be available at http://localhost:5173*

## Usage Guide

1. **Login**: Use the default credentials (or just click Sign In) on the modern split-screen login page.
2. **Data Pipeline**: Go to the "Pipeline" tab and click "Run Full Pipeline" to start training models on your dataset. *Note: LSTM and Prophet training may take several minutes.*
3. **Dashboard**: View executive KPIs and model distributions.
4. **Forecast**: Visualize the 8-week predictions for each state using the selected best model.
5. **Compare**: Compare RMSE, MAE, and MAPE across all trained models.
