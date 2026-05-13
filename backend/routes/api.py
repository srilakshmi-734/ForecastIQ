from fastapi import APIRouter, HTTPException, BackgroundTasks, Response
from pydantic import BaseModel
from typing import Dict, List, Optional, Any
from services.data_processing import load_and_clean_data, aggregate_weekly_sales, create_features
from services.model_training import train_and_evaluate_models
from utils.helpers import load_json
import os
import glob
import pandas as pd
import io

router = APIRouter()

# Pydantic Schemas
class TrainRequest(BaseModel):
    force_retrain: bool = False

class TrainResponse(BaseModel):
    status: str
    message: str

class HealthResponse(BaseModel):
    status: str
    message: str

OUTPUTS_DIR = os.path.join(os.path.dirname(__file__), '..', 'outputs')

@router.get("/health", response_model=HealthResponse)
def health_check():
    return {"status": "ok", "message": "ForecastIQ backend is running"}

def run_training_pipeline(force_retrain: bool = False):
    try:
        df = load_and_clean_data()
        weekly_df = aggregate_weekly_sales(df)
        featured_df = create_features(weekly_df)
        train_and_evaluate_models(featured_df, force_retrain=force_retrain)
    except Exception as e:
        print(f"Training pipeline failed: {e}")

@router.post("/train", response_model=TrainResponse)
def trigger_training(request: TrainRequest, background_tasks: BackgroundTasks):
    try:
        # Check if dataset exists by trying to load it
        load_and_clean_data()
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Dataset error: {e}")
        
    background_tasks.add_task(run_training_pipeline, request.force_retrain)
    return {"status": "success", "message": "Training pipeline started in the background. This may take a while."}

@router.get("/training/status")
def get_training_status():
    status_file = os.path.join(OUTPUTS_DIR, "training_status.json")
    data = load_json(status_file)
    if not data:
        return {"status": "idle", "progress": 0, "message": "No training in progress"}
    return data

@router.get("/forecast/{state}")
def get_forecast(state: str):
    file_path = os.path.join(OUTPUTS_DIR, f"{state}_forecast.json")
    data = load_json(file_path)
    if not data:
        raise HTTPException(status_code=404, detail=f"Forecast for state '{state}' not found. Please train models first.")
    return data

@router.get("/forecast/{state}/download")
def download_forecast(state: str):
    file_path = os.path.join(OUTPUTS_DIR, f"{state}_forecast.json")
    data = load_json(file_path)
    if not data:
        raise HTTPException(status_code=404, detail=f"Forecast for state '{state}' not found.")
        
    # Create CSV from the JSON structure
    dates = data.get("dates", [])
    forecast = data.get("forecast", [])
    lower_bound = data.get("confidence_lower", [])
    upper_bound = data.get("confidence_upper", [])
    
    df = pd.DataFrame({
        "Date": dates,
        "Predicted_Sales": forecast
    })
    
    if lower_bound and upper_bound:
        df["Confidence_Lower"] = lower_bound
        df["Confidence_Upper"] = upper_bound
        
    df["Model_Used"] = data.get("best_model", "Unknown")
    df["State"] = state
    
    stream = io.StringIO()
    df.to_csv(stream, index=False)
    response = Response(content=stream.getvalue(), media_type="text/csv")
    response.headers["Content-Disposition"] = f"attachment; filename={state}_forecast.csv"
    return response

@router.get("/metrics")
def get_all_metrics():
    if not os.path.exists(OUTPUTS_DIR):
        return {"metrics": {}}
        
    files = glob.glob(os.path.join(OUTPUTS_DIR, "*_forecast.json"))
    if not files:
        return {"metrics": {}}
        
    all_metrics = {}
    for f in files:
        state = os.path.basename(f).replace("_forecast.json", "")
        data = load_json(f)
        if data:
            all_metrics[state] = data.get("metrics", {})
    return {"metrics": all_metrics}

@router.get("/models")
def get_models_status():
    if not os.path.exists(OUTPUTS_DIR):
        return {"status": "No models trained"}
        
    files = glob.glob(os.path.join(OUTPUTS_DIR, "*_forecast.json"))
    if not files:
        return {"status": "No models trained"}
        
    best_models = {}
    for f in files:
        state = os.path.basename(f).replace("_forecast.json", "")
        data = load_json(f)
        if data:
            best_models[state] = data.get("best_model", "None")
    return {"trained_states": list(best_models.keys()), "best_models": best_models}
