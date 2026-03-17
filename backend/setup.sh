#!/bin/bash
echo "========================================"
echo "DeckForge Backend Setup"
echo "========================================"
echo ""

echo "Creating virtual environment..."
python -m venv venv

echo "Activating virtual environment..."
source venv/bin/activate

echo "Installing dependencies..."
pip install -r requirements.txt

echo "Installing Playwright browser binaries..."
python -m playwright install chromium

echo ""
echo "========================================"
echo "Setup complete!"
echo "========================================"
echo ""
echo "To run the backend:"
echo "  cd app"
echo "  uvicorn main:app --reload --port 8000"
echo ""
