@echo off
echo === Churn Dashboard Setup ===
echo Installing Python dependencies...
pip install -r backend/requirements.txt
echo.
echo Setup complete!
echo.
echo To run the app:
echo   cd backend
echo   python app.py
echo.
echo Then open: http://localhost:5001
pause
