# app.py
import joblib
import uvicorn
from fastapi import FastAPI
from schemas import TransactionInput
from features import create_features
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import os

app = FastAPI()


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # later restrict
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
model = joblib.load("artifacts/model.pkl")
encoders = joblib.load("artifacts/encoders.pkl")
txn_map = joblib.load("artifacts/txn_map.pkl")
amt_map = joblib.load("artifacts/amt_map.pkl")
columns = joblib.load("artifacts/columns.pkl")

# Serve Frontend
frontend_path = os.path.join(os.path.dirname(__file__), "frontend", "build")

@app.get("/{full_path:path}")
async def serve_react_app(full_path: str):
    if full_path == "" or full_path == "index.html":
        return FileResponse(os.path.join(frontend_path, "index.html"))
    
    file_path = os.path.join(frontend_path, full_path)
    if os.path.isfile(file_path):
        return FileResponse(file_path)
    
    # Return index.html for SPA routing unless it's an API call
    if not full_path.startswith("predict"):
        return FileResponse(os.path.join(frontend_path, "index.html"))
    
    return {"error": "Not Found"}

@app.post("/predict")
def predict(data: TransactionInput):
    df = create_features(
        data.dict(),
        txn_map,
        amt_map,
        encoders,
        columns
    )

    prob = model.predict_proba(df)[0][1]

    return {
        "fraud_probability": float(prob),
        "prediction": "Fraud 🚨" if prob > 0.5 else "Legitimate ✅"
    }