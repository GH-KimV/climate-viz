# EcoVision: Climate Visualizer

A full-stack web application for exploring climate data with interactive visualizations. Built with Python Flask backend, React frontend, and MySQL database.

## 🌟 Project Overview

EcoVision transforms raw climate metrics into intuitive visuals, making complex environmental data accessible to everyone from scientists to students. The application allows users to explore climate trends and patterns through an interactive dashboard with filtering capabilities.

## ✅ What's Been Implemented

### 🗄️ Database Layer

- **MySQL Database**: Complete setup with optimized schema
- **Data Seeding**: 40 climate data points across 3 locations and 2 metrics
- **Schema Design**:
  - `locations` table (Irvine, Tokyo, London with coordinates)
  - `metrics` table (Temperature, Precipitation with units)
  - `climate_data` table (40 data points with quality indicators)
  - Performance indexes and foreign key constraints
  - Data spans January-April 2025

### 🔌 API Layer

- **Flask REST API** with comprehensive endpoints:
  - `GET /api/v1/locations` - All available locations with coordinates
  - `GET /api/v1/metrics` - All climate metrics with descriptions and units
  - `GET /api/v1/climate` - Main data endpoint with advanced filtering
- **Advanced Filtering**: Location, date range, metric type, and quality threshold
- **Quality-weighted Data**: Excellent, good, questionable, poor quality indicators
- **Error Handling**: Proper validation and error responses
- **CORS Support**: Ready for frontend integration

### 🎨 Frontend Integration

- **React + Vite + TailwindCSS** setup
- **Chart.js Integration** for data visualizations
- **Complete Filters Component** with all filtering capabilities
- **Advanced Value Range Filters** with dynamic presets
- **Anomaly Detection** with statistical analysis and visual highlighting
- **API Integration** with proper error handling
- **Quality-based Color Coding** for data visualization
- **Dynamic Preset Generation** based on actual data statistics
- **Smart Unit Display** - charts show correct units for each metric
- **Contextual Chart Titles** - automatically include metric information
- **Responsive Design** with modern UI components
- **Real-time Data Fetching** from backend API

## 🌟 Advanced Features Implemented

### 🔍 **Smart Filtering System**

- **Value Range Filters**: Min/max sliders for precise data filtering
- **Dynamic Presets**: Intelligent preset generation based on actual data statistics
- **Anomaly Detection**: Statistical analysis to highlight unusual data points (Z-score > 2)
- **Quality-Based Filtering**: Filter by data quality (excellent, good, questionable, poor)

### 📊 **Enhanced Data Visualization**

- **Contextual Chart Titles**: Automatically include metric information
- **Smart Unit Display**: Charts show correct units for each metric
- **Anomaly Highlighting**: Bright magenta points with larger radius for anomalies
- **Quality Color Coding**: Visual representation of data quality levels
- **Multi-Metric Support**: Handle datasets with multiple metrics intelligently

### 🎯 **User Experience Improvements**

- **Real-Time Filter Updates**: Instant visual feedback on filter changes
- **Active Filter Summary**: Visual tags showing all applied filters
- **Filter Presets**: Quick analysis presets (Winter Analysis, Quality Focus, Anomaly Hunt)
- **Quick Comparison Mode**: Side-by-side location and metric comparison
- **Smart Suggestions**: Context-aware suggestions based on current filter selections
- **Responsive Design**: Works seamlessly across different screen sizes
- **Error Handling**: Graceful error messages and loading states

## 🚀 Quick Start

### Prerequisites

- macOS (tested on macOS 14.6.0)
- Homebrew
- Python 3.13+
- Node.js (for frontend)

### 1. Database Setup

```bash
# Install MySQL
brew install mysql

# Start MySQL service
brew services start mysql

# Install MySQL development dependencies
brew install pkg-config mysql-client
```

### 2. Backend Setup

```bash
# Clone and navigate to project
cd swe-take-home-1-main

# Create virtual environment
python3 -m venv venv
source venv/bin/activate

# Install Python dependencies
export LDFLAGS="-L/opt/homebrew/opt/mysql-client/lib"
export CPPFLAGS="-I/opt/homebrew/opt/mysql-client/include"
export PKG_CONFIG_PATH="/opt/homebrew/opt/mysql-client/lib/pkgconfig"
pip install flask flask-mysqldb flask-cors

# Create database
mysql -u root -e "CREATE DATABASE IF NOT EXISTS climate_data;"

# Run database schema
mysql -u root < backend/schema.sql

# Seed database with sample data
python backend/seed_database.py
```

### 3. Start the API Server

```bash
# Activate virtual environment
source venv/bin/activate

# Set MySQL environment variables
export LDFLAGS="-L/opt/homebrew/opt/mysql-client/lib"
export CPPFLAGS="-I/opt/homebrew/opt/mysql-client/include"
export PKG_CONFIG_PATH="/opt/homebrew/opt/mysql-client/lib/pkgconfig"

# Start Flask server
python backend/app.py
```

The API will be available at `http://localhost:5001`

### 4. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will be available at `http://localhost:3001` (or the next available port)

## 🧪 Testing the API

### Test Basic Endpoints

```bash
# Get all locations
curl http://localhost:5001/api/v1/locations

# Get all metrics
curl http://localhost:5001/api/v1/metrics

# Get all climate data
curl http://localhost:5001/api/v1/climate
```

### Test Filtering

```bash
# Filter by location and metric
curl "http://localhost:5001/api/v1/climate?location_id=1&metric=temperature"

# Filter by quality threshold
curl "http://localhost:5001/api/v1/climate?quality_threshold=excellent"

# Filter by date range
curl "http://localhost:5001/api/v1/climate?start_date=2025-02-01&end_date=2025-03-31"

# Filter by value range
curl "http://localhost:5001/api/v1/climate?min_value=20&max_value=30"

# Show only anomalies
curl "http://localhost:5001/api/v1/climate?show_anomalies=true"

# Get metric statistics
curl "http://localhost:5001/api/v1/metric-stats"

# Complex filtering
curl "http://localhost:5001/api/v1/climate?location_id=1&metric=temperature&quality_threshold=good&min_value=20"
```

## 📊 Sample Data

The application includes realistic climate data:

- **3 Locations**: Irvine (USA), Tokyo (Japan), London (UK)
- **2 Metrics**: Temperature (°C), Precipitation (mm)
- **40 Data Points**: Spanning January-April 2025
- **Quality Indicators**: Each data point has quality rating (excellent, good, questionable, poor)

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React Frontend│    │  Flask API      │    │  MySQL Database │
│                 │    │                 │    │                 │
│ • Components    │◄──►│ • REST Endpoints│◄──►│ • Locations     │
│ • Charts        │    │ • Filtering     │    │ • Metrics       │
│ • Filters       │    │ • Validation    │    │ • Climate Data  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🔧 Development Status

### ✅ Completed

- [x] Database schema and data seeding
- [x] All basic API endpoints (`/locations`, `/metrics`, `/climate`)
- [x] Advanced filtering capabilities (location, date, metric, quality, value range)
- [x] Value range sliders with dynamic presets
- [x] Anomaly detection with statistical analysis
- [x] Metric statistics API endpoint for dynamic calculations
- [x] Error handling and validation
- [x] Frontend foundation and components
- [x] Complete Filters component with all filtering options
- [x] API integration with proper error handling
- [x] Dynamic chart titles and unit display
- [x] Quality-based color coding and anomaly highlighting
- [x] Smart preset generation based on actual data statistics
- [x] Creative UI/UX features:
  - [x] Filter Presets: "Winter Analysis", "Quality Focus", "Anomaly Hunt"
  - [x] Quick Comparison Mode: Side-by-side location comparison
  - [x] Smart Suggestions: "Based on your selection, you might also want to see..."

### 🚧 Next Steps

- [x] Complete Filters component implementation
- [x] Wire up frontend API calls
- [x] Frontend-backend integration
- [ ] Implement summary and trends endpoints (backend)
- [ ] End-to-end testing

## 📝 API Documentation

Full API documentation is available in `docs/api.md` with detailed endpoint specifications, request/response formats, and examples.

## 🤝 Contributing

This is a take-home assessment project. The codebase demonstrates full-stack development skills including:

- Database design and optimization
- RESTful API development
- Frontend component architecture
- Data visualization concepts
- Error handling and validation
