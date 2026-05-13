import pandas as pd
import numpy as np
import os
import logging
from statsmodels.tsa.arima.model import ARIMA
from prophet import Prophet
import xgboost as xgb
from sklearn.preprocessing import MinMaxScaler
import tensorflow as tf
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dense
from tensorflow.keras.callbacks import EarlyStopping

from utils.helpers import calculate_metrics, save_model, save_json, load_json

logger = logging.getLogger("ForecastIQ")

MODELS_DIR = os.path.join(os.path.dirname(__file__), '..', 'models')
OUTPUTS_DIR = os.path.join(os.path.dirname(__file__), '..', 'outputs')
STATUS_FILE = os.path.join(OUTPUTS_DIR, 'training_status.json')
BEST_MODELS_FILE = os.path.join(OUTPUTS_DIR, 'best_models.json')

def update_status(status, progress, message, current_state=""):
    save_json({
        "status": status,
        "progress": progress,
        "message": message,
        "current_state": current_state
    }, STATUS_FILE)

def train_and_evaluate_models(df, force_retrain=False):
    update_status("running", 5, "Starting training pipeline...", "")
    
    states = df['State'].unique()
    total_states = len(states)
    all_metrics = {}
    
    # Load existing best models if available
    best_models_global = load_json(BEST_MODELS_FILE) or {}
    
    # Iterate through each state
    for idx, state in enumerate(states):
        progress = int(5 + (idx / total_states) * 90)
        update_status("running", progress, f"Training models for {state} ({idx+1}/{total_states})", state)
        logger.info(f"Processing state: {state}")
        
        state_df = df[df['State'] == state].copy()
        
        # Split train/test (last 8 weeks as test for evaluation)
        if len(state_df) < 16:
            continue # not enough data
            
        train = state_df.iloc[:-8]
        test = state_df.iloc[-8:]
        
        y_train = train['Total'].values
        y_test = test['Total'].values
        
        models_metrics = {}
        forecast_file = os.path.join(OUTPUTS_DIR, f"{state}_forecast.json")
        
        # Implement Caching: if force_retrain is False and forecast exists, we can skip training entirely
        if not force_retrain and os.path.exists(forecast_file):
            logger.info(f"Caching hit for {state}. Skipping training.")
            existing_data = load_json(forecast_file)
            if existing_data:
                all_metrics[state] = existing_data
                best_models_global[state] = existing_data.get("best_model", "None")
                continue
        
        # 1. ARIMA
        try:
            arima_model = ARIMA(y_train, order=(1, 1, 1))
            arima_fit = arima_model.fit()
            arima_pred = arima_fit.forecast(steps=8)
            models_metrics['ARIMA'] = calculate_metrics(y_test, arima_pred)
        except Exception as e:
            logger.error(f"ARIMA failed for {state}: {e}")
            
        # 2. Prophet
        try:
            prophet_df = train[['Date', 'Total']].rename(columns={'Date': 'ds', 'Total': 'y'})
            prophet_model = Prophet()
            prophet_model.fit(prophet_df)
            future = prophet_model.make_future_dataframe(periods=8, freq='W-MON')
            prophet_pred = prophet_model.predict(future)['yhat'].iloc[-8:].values
            models_metrics['Prophet'] = calculate_metrics(y_test, prophet_pred)
        except Exception as e:
            logger.error(f"Prophet failed for {state}: {e}")
            
        # 3. XGBoost
        try:
            features = ['Week', 'Month', 'Lag_1', 'Lag_4', 'Rolling_Mean_4', 'Rolling_Std_4', 'Holiday_Flag']
            X_train = train[features]
            X_test = test[features]
            
            xgb_model = xgb.XGBRegressor(n_estimators=100, max_depth=3)
            xgb_model.fit(X_train, y_train)
            xgb_pred = xgb_model.predict(X_test)
            models_metrics['XGBoost'] = calculate_metrics(y_test, xgb_pred)
            
            save_model(xgb_model, os.path.join(MODELS_DIR, f"{state}_xgboost.pkl"))
        except Exception as e:
            logger.error(f"XGBoost failed for {state}: {e}")
            
        # 4. LSTM
        try:
            scaler = MinMaxScaler()
            y_train_scaled = scaler.fit_transform(y_train.reshape(-1, 1))
            
            lookback = 4
            X_lstm, y_lstm = [], []
            for i in range(len(y_train_scaled) - lookback):
                X_lstm.append(y_train_scaled[i:i+lookback])
                y_lstm.append(y_train_scaled[i+lookback])
            X_lstm, y_lstm = np.array(X_lstm), np.array(y_lstm)
            
            lstm_model = Sequential()
            lstm_model.add(LSTM(50, activation='relu', input_shape=(lookback, 1)))
            lstm_model.add(Dense(1))
            lstm_model.compile(optimizer='adam', loss='mse')
            
            early_stop = EarlyStopping(monitor='loss', patience=3, restore_best_weights=True)
            lstm_model.fit(X_lstm, y_lstm, epochs=20, batch_size=4, verbose=0, callbacks=[early_stop])
            
            lstm_pred = []
            curr_seq = y_train_scaled[-lookback:].reshape(1, lookback, 1)
            for _ in range(8):
                pred = lstm_model.predict(curr_seq, verbose=0)[0][0]
                lstm_pred.append(pred)
                curr_seq = np.append(curr_seq[:, 1:, :], [[[pred]]], axis=1)
                
            lstm_pred = scaler.inverse_transform(np.array(lstm_pred).reshape(-1, 1)).flatten()
            models_metrics['LSTM'] = calculate_metrics(y_test, lstm_pred)
            
            os.makedirs(MODELS_DIR, exist_ok=True)
            lstm_model.save(os.path.join(MODELS_DIR, f"{state}_lstm.h5"))
        except Exception as e:
            logger.error(f"LSTM failed for {state}: {e}")
            
        # Select best model based on RMSE
        if models_metrics:
            best_model = min(models_metrics, key=lambda k: models_metrics[k]['RMSE'])
        else:
            best_model = "None"
            
        best_models_global[state] = best_model
            
        # Generate final forecast
        final_forecast = []
        conf_lower = []
        conf_upper = []
        future_dates = pd.date_range(start=state_df['Date'].iloc[-1] + pd.Timedelta(days=7), periods=8, freq='W-MON')
        
        try:
            if best_model == 'ARIMA':
                full_arima = ARIMA(state_df['Total'].values, order=(1, 1, 1))
                res = full_arima.fit()
                forecast_res = res.get_forecast(steps=8)
                final_forecast = forecast_res.predicted_mean.tolist()
                conf_int = forecast_res.conf_int(alpha=0.05)
                conf_lower = conf_int[:, 0].tolist()
                conf_upper = conf_int[:, 1].tolist()
            elif best_model == 'Prophet':
                prophet_df = state_df[['Date', 'Total']].rename(columns={'Date': 'ds', 'Total': 'y'})
                full_prophet = Prophet()
                full_prophet.fit(prophet_df)
                future = full_prophet.make_future_dataframe(periods=8, freq='W-MON')
                forecast_res = full_prophet.predict(future).iloc[-8:]
                final_forecast = forecast_res['yhat'].values.tolist()
                conf_lower = forecast_res['yhat_lower'].values.tolist()
                conf_upper = forecast_res['yhat_upper'].values.tolist()
            elif best_model == 'XGBoost':
                full_xgb = xgb.XGBRegressor(n_estimators=100, max_depth=3)
                features = ['Week', 'Month', 'Lag_1', 'Lag_4', 'Rolling_Mean_4', 'Rolling_Std_4', 'Holiday_Flag']
                full_xgb.fit(state_df[features], state_df['Total'])
                last_features = state_df[features].iloc[-1:].copy()
                future_features = pd.concat([last_features]*8)
                future_features['Week'] = future_features['Week'] + np.arange(1, 9)
                final_forecast = full_xgb.predict(future_features).tolist()
            elif best_model == 'LSTM':
                full_y_scaled = scaler.fit_transform(state_df['Total'].values.reshape(-1, 1))
                curr_seq = full_y_scaled[-lookback:].reshape(1, lookback, 1)
                full_lstm_pred = []
                for _ in range(8):
                    pred = lstm_model.predict(curr_seq, verbose=0)[0][0]
                    full_lstm_pred.append(pred)
                    curr_seq = np.append(curr_seq[:, 1:, :], [[[pred]]], axis=1)
                final_forecast = scaler.inverse_transform(np.array(full_lstm_pred).reshape(-1, 1)).flatten().tolist()
        except Exception as e:
            logger.error(f"Final forecast failed for {state}: {e}")
            final_forecast = [0]*8
            
        output_data = {
            "state": state,
            "metrics": models_metrics,
            "best_model": best_model,
            "forecast": final_forecast,
            "confidence_lower": conf_lower,
            "confidence_upper": conf_upper,
            "dates": [d.strftime('%Y-%m-%d') for d in future_dates],
            "historical_dates": state_df['Date'].dt.strftime('%Y-%m-%d').tolist(),
            "historical_values": state_df['Total'].tolist()
        }
        save_json(output_data, forecast_file)
        
        all_metrics[state] = output_data
        
        # Save central best models index
        save_json(best_models_global, BEST_MODELS_FILE)
        
    update_status("completed", 100, "Pipeline completed successfully", "")
    return all_metrics
