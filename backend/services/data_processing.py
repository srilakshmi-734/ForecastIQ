import pandas as pd
import numpy as np
import os

DATA_PATH = os.path.join(os.path.dirname(__file__), '..', 'data', 'sales_data.csv')
EXCEL_PATH = os.path.join(os.path.dirname(__file__), '..', 'data', 'sales_data.xlsx')

def load_and_clean_data():
    if os.path.exists(DATA_PATH):
        df = pd.read_csv(DATA_PATH)
    elif os.path.exists(EXCEL_PATH):
        df = pd.read_excel(EXCEL_PATH)
    else:
        raise FileNotFoundError("Dataset not found in backend/data/ folder.")
    
    # Check required columns
    required_cols = ['State', 'Date', 'Total']
    for col in required_cols:
        if col not in df.columns:
            raise ValueError(f"Missing required column: {col}")
            
    # Clean Total column (remove spaces, commas and convert to float)
    if df['Total'].dtype == object:
        df['Total'] = df['Total'].astype(str).str.replace(',', '').str.strip().astype(float)
        
    # Convert Date to datetime handling mixed formats
    df['Date'] = pd.to_datetime(df['Date'], format='mixed', dayfirst=True)
    
    # Handle missing values
    df = df.dropna(subset=['Date', 'State'])
    df['Total'] = df['Total'].fillna(df['Total'].mean())
    
    # Sort by date
    df = df.sort_values(by=['State', 'Date']).reset_index(drop=True)
    
    return df

def aggregate_weekly_sales(df):
    """Aggregate sales to weekly frequency to reduce noise and fit 8-week forecasting."""
    weekly_df = df.groupby(['State', pd.Grouper(key='Date', freq='W-MON')])['Total'].sum().reset_index()
    weekly_df = weekly_df.sort_values(by=['State', 'Date']).reset_index(drop=True)
    return weekly_df

def create_features(df):
    """Create time series features for machine learning models."""
    df = df.copy()
    
    # Ensure sorted by State and Date
    df = df.sort_values(by=['State', 'Date']).reset_index(drop=True)
    
    # Date features
    df['DayOfWeek'] = df['Date'].dt.dayofweek
    df['Week'] = df['Date'].dt.isocalendar().week.astype(int)
    df['Month'] = df['Date'].dt.month
    
    # Simplistic holiday flag (November, December)
    df['Holiday_Flag'] = df['Month'].isin([11, 12]).astype(int)
    
    # Group by state to create lag and rolling features
    dfs = []
    for state, state_df in df.groupby('State'):
        state_df = state_df.copy()
        
        # Lag features
        state_df['Lag_1'] = state_df['Total'].shift(1)
        state_df['Lag_4'] = state_df['Total'].shift(4) # 4 weeks lag
        
        # Rolling features
        state_df['Rolling_Mean_4'] = state_df['Total'].rolling(window=4).mean()
        state_df['Rolling_Std_4'] = state_df['Total'].rolling(window=4).std()
        
        # Impute early lags for the state
        state_df = state_df.bfill()
        # Fallback if there are still NaNs
        state_df = state_df.fillna(0)
        
        dfs.append(state_df)
        
    featured_df = pd.concat(dfs).reset_index(drop=True)
    
    return featured_df
