# DeckForge - AI-Powered Presentation Platform

A production-ready AI presentation generator that creates stunning PowerPoint presentations in seconds.

## Features

- **AI-Powered Generation**: Describe your topic and get a complete presentation
- **11 Professional Layouts**: hero_center, hero_split, content_bullets, two_column, three_column, image_full, quote, stats_grid, timeline, comparison, closing
- **Real-time Preview**: Beautiful 16:9 slide preview with smooth animations
- **PPTX Export**: Download your presentation as a PowerPoint file
- **Presentation Mode**: Fullscreen presentation with keyboard navigation
- **Speaker Notes**: Built-in speaker notes for each slide
- **Theme Switching**: Multiple editor themes (Midnight, Obsidian, Arctic)

## Prerequisites

- Python 3.11+
- Node.js 18+
- Google Gemini API key

## Installation

### Backend

```bash
cd backend
pip install -r requirements.txt
```

### Frontend

```bash
cd frontend
npm install
```

## Configuration

1. Copy the `.env` file in the backend directory:
```bash
cd backend
copy .env .env.local
```

2. Edit `.env.local` and add your Google API key:
```
GOOGLE_API_KEY=your-gemini-api-key-here
```

Get your API key from: https://aistudio.google.com/app/apikey

Optional: Add Unsplash API key for image search:
```
UNSPLASH_ACCESS_KEY=your-unsplash-key-here
```

Optional: Protect write/AI endpoints with an API key:
```
BACKEND_REQUIRE_API_KEY=true
BACKEND_API_ACCESS_KEY=your-strong-shared-key
```

Optional: Tune in-process rate limiting:
```
BACKEND_RATE_LIMIT_ENABLED=true
BACKEND_RATE_LIMIT_PER_MINUTE=120
BACKEND_RATE_LIMIT_GENERATE_PER_MINUTE=20
```

If API key protection is enabled, set this in frontend env (for Vite dev/build):
```
VITE_BACKEND_API_ACCESS_KEY=your-strong-shared-key
```

## Running the Application

### Start Backend (Terminal 1)

```bash
cd backend
cd app
uvicorn main:app --reload --port 8000
```

The backend will be available at: http://localhost:8000

### Start Frontend (Terminal 2)

```bash
cd frontend
npm run dev
```

The frontend will be available at: http://localhost:5173

## Usage

1. Open http://localhost:5173 in your browser
2. Click the **Generate** button (✨)
3. Enter your presentation topic, select number of slides, audience, and style
4. Click **Generate Presentation**
5. Review your slides in the editor
6. Use **Export** to download as PPTX
7. Use **Present** for fullscreen presentation mode

## API Endpoints

- `GET /health` - Health check
- `POST /api/generate` - Generate a new presentation
- `POST /api/export/pptx` - Export presentation to PowerPoint

## Project Structure

```
deckforge/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI application
│   │   ├── config.py        # Configuration settings
│   │   ├── schemas.py       # Pydantic schemas
│   │   └── services/
│   │       ├── ai_engine.py       # Gemini AI integration
│   │       ├── image_service.py   # Unsplash image search
│   │       └── export_engine.py  # PPTX export
│   ├── requirements.txt
│   └── .env
└── frontend/
    ├── src/
    │   ├── App.jsx          # Main React application
    │   ├── main.jsx         # Entry point
    │   └── index.css        # Tailwind styles
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    └── index.html
```

## Technologies

### Backend
- FastAPI - Modern Python web framework
- Google Gemini - AI for content generation
- python-pptx - PowerPoint file generation

### Frontend
- React 18 - UI framework
- Vite - Build tool
- Tailwind CSS - Styling
- Framer Motion - Animations
- Lucide React - Icons
