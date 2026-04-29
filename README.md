# Fraud Detection System

A full-stack application for detecting fraudulent transactions using Machine Learning.

## Project Structure

- `app.py`: FastAPI server.
- `artifacts/`: Trained ML model and encoders.
- `frontend/`: React application.
- `requirements.txt`: Python dependencies.
- `Procfile`: Deployment configuration.

## Local Setup

### 1. Backend
```bash
python -m venv myenv
source myenv/bin/activate  # or myenv\Scripts\activate on Windows
pip install -r requirements.txt
uvicorn app:app --reload
```

### 2. Frontend
```bash
cd frontend
npm install
npm start
```

## Deployment

This project is configured to be deployed as a single unit on platforms like **Render** or **Heroku**.

### Build Command
```bash
cd frontend && npm install && npm run build && cd .. && pip install -r requirements.txt
```

### Start Command
```bash
gunicorn -w 4 -k uvicorn.workers.UvicornWorker app:app --bind 0.0.0.0:$PORT
```
