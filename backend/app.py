# app.py - EcoVision: Climate Visualizer API
# This file contains basic Flask setup code to get you started.
# You may opt to use FastAPI or another framework if you prefer.

from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_mysqldb import MySQL
import os

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# MySQL Configuration
app.config['MYSQL_HOST'] = os.environ.get('MYSQL_HOST', 'localhost')
app.config['MYSQL_USER'] = os.environ.get('MYSQL_USER', 'root')
app.config['MYSQL_PASSWORD'] = os.environ.get('MYSQL_PASSWORD', '')
app.config['MYSQL_DB'] = os.environ.get('MYSQL_DB', 'climate_data')
mysql = MySQL(app)

# Quality weights to be used in calculations
QUALITY_WEIGHTS = {
    'excellent': 1.0,
    'good': 0.8,
    'questionable': 0.5,
    'poor': 0.3
}

def detect_anomalies(climate_data):
    """
    Detect anomalies in climate data using statistical methods.
    Anomalies are defined as values that are more than 2 standard deviations from the mean.
    """
    import statistics
    
    # Group data by metric and location for accurate anomaly detection
    grouped_data = {}
    for data_point in climate_data:
        key = (data_point['metric'], data_point['location_id'])
        if key not in grouped_data:
            grouped_data[key] = []
        grouped_data[key].append(data_point)
    
    # Detect anomalies for each group
    for key, data_group in grouped_data.items():
        if len(data_group) < 3:  # Need at least 3 points for statistical analysis
            continue
            
        values = [dp['value'] for dp in data_group]
        mean_val = statistics.mean(values)
        std_dev = statistics.stdev(values) if len(values) > 1 else 0
        
        # Mark anomalies (values more than 2 standard deviations from mean)
        for data_point in data_group:
            z_score = abs((data_point['value'] - mean_val) / std_dev) if std_dev > 0 else 0
            data_point['is_anomaly'] = z_score > 2
            data_point['z_score'] = round(z_score, 2)
            data_point['deviation_from_mean'] = round(data_point['value'] - mean_val, 2)
    
    return climate_data

@app.route('/api/v1/climate', methods=['GET'])
def get_climate_data():
    """
    Retrieve climate data with optional filtering.
    Query parameters: location_id, start_date, end_date, metric, quality_threshold
    
    Returns climate data in the format specified in the API docs.
    """
    try:
        cursor = mysql.connection.cursor()
        
        # Get query parameters
        location_id = request.args.get('location_id')
        start_date = request.args.get('start_date')
        end_date = request.args.get('end_date')
        metric = request.args.get('metric')
        quality_threshold = request.args.get('quality_threshold')
        min_value = request.args.get('min_value')
        max_value = request.args.get('max_value')
        show_anomalies = request.args.get('show_anomalies', 'false').lower() == 'true'
        
        # Validate quality threshold if provided
        valid_qualities = ['poor', 'questionable', 'good', 'excellent']
        if quality_threshold and quality_threshold not in valid_qualities:
            return jsonify({"error": f"Invalid quality_threshold. Must be one of: {', '.join(valid_qualities)}"}), 400
        
        # Build base query with JOINs
        base_query = """
            SELECT 
                cd.id,
                cd.location_id,
                l.name as location_name,
                l.latitude,
                l.longitude,
                l.country,
                l.region,
                cd.date,
                m.name as metric,
                cd.value,
                m.unit,
                cd.quality
            FROM climate_data cd
            JOIN locations l ON cd.location_id = l.id
            JOIN metrics m ON cd.metric_id = m.id
        """
        
        # Build WHERE conditions
        where_conditions = []
        params = []
        
        if location_id:
            where_conditions.append("cd.location_id = %s")
            params.append(location_id)
            
        if start_date:
            where_conditions.append("cd.date >= %s")
            params.append(start_date)
            
        if end_date:
            where_conditions.append("cd.date <= %s")
            params.append(end_date)
            
        if metric:
            where_conditions.append("m.name = %s")
            params.append(metric)
            
        if quality_threshold:
            # Quality filtering: only include data with quality >= threshold
            quality_order = ['poor', 'questionable', 'good', 'excellent']
            threshold_index = quality_order.index(quality_threshold)
            valid_qualities_for_threshold = quality_order[threshold_index:]
            placeholders = ','.join(['%s'] * len(valid_qualities_for_threshold))
            where_conditions.append(f"cd.quality IN ({placeholders})")
            params.extend(valid_qualities_for_threshold)
            
        if min_value is not None:
            where_conditions.append("cd.value >= %s")
            params.append(float(min_value))
            
        if max_value is not None:
            where_conditions.append("cd.value <= %s")
            params.append(float(max_value))
        
        # Combine query
        if where_conditions:
            query = base_query + " WHERE " + " AND ".join(where_conditions)
        else:
            query = base_query
            
        query += " ORDER BY cd.date, l.name, m.name"
        
        # Execute query
        cursor.execute(query, params)
        
        # Format response data
        climate_data = []
        for row in cursor.fetchall():
            data_point = {
                "id": row[0],
                "location_id": row[1],
                "location_name": row[2],
                "latitude": float(row[3]),
                "longitude": float(row[4]),
                "country": row[5],
                "region": row[6],
                "date": str(row[7]),
                "metric": row[8],
                "value": float(row[9]),
                "unit": row[10],
                "quality": row[11]
            }
            climate_data.append(data_point)
        
        # Anomaly detection
        if show_anomalies and climate_data:
            climate_data = detect_anomalies(climate_data)
        
        # Prepare response metadata
        meta = {
            "total_count": len(climate_data),
            "page": 1,
            "per_page": 50
        }
        
        return jsonify({"data": climate_data, "meta": meta})
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if 'cursor' in locals():
            cursor.close()

@app.route('/api/v1/locations', methods=['GET'])
def get_locations():
    """
    Retrieve all available locations.
    
    Returns location data in the format specified in the API docs.
    """
    try:
        cursor = mysql.connection.cursor()
        
        # Query all locations
        cursor.execute("""
            SELECT id, name, country, latitude, longitude, region
            FROM locations
            ORDER BY name
        """)
        
        locations = []
        for row in cursor.fetchall():
            locations.append({
                "id": row[0],
                "name": row[1],
                "country": row[2],
                "latitude": float(row[3]),
                "longitude": float(row[4]),
                "region": row[5] if row[5] else None
            })
        
        return jsonify({"data": locations})
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if 'cursor' in locals():
            cursor.close()

@app.route('/api/v1/metrics', methods=['GET'])
def get_metrics():
    """
    Retrieve all available climate metrics.
    
    Returns metric data in the format specified in the API docs.
    """
    try:
        cursor = mysql.connection.cursor()
        
        # Query all metrics
        cursor.execute("""
            SELECT id, name, display_name, unit, description
            FROM metrics
            ORDER BY name
        """)
        
        metrics = []
        for row in cursor.fetchall():
            metrics.append({
                "id": row[0],
                "name": row[1],
                "display_name": row[2],
                "unit": row[3],
                "description": row[4]
            })
        
        return jsonify({"data": metrics})
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if 'cursor' in locals():
            cursor.close()

@app.route('/api/v1/summary', methods=['GET'])
def get_summary():
    """
    Retrieve quality-weighted summary statistics for climate data.
    Query parameters: location_id, start_date, end_date, metric, quality_threshold
    
    Returns weighted min, max, and avg values for each metric in the format specified in the API docs.
    """
    # TODO: Implement this endpoint
    # 1. Get query parameters from request.args
    # 2. Validate quality_threshold if provided
    # 3. Get list of metrics to summarize
    # 4. For each metric:
    #    - Calculate quality-weighted statistics using QUALITY_WEIGHTS
    #    - Calculate quality distribution
    #    - Apply proper filtering
    # 5. Format response according to API specification
    
    return jsonify({"data": {}})

@app.route('/api/v1/trends', methods=['GET'])
def get_trends():
    """
    Analyze trends and patterns in climate data.
    Query parameters: location_id, start_date, end_date, metric, quality_threshold
    
    Returns trend analysis including direction, rate of change, anomalies, and seasonality.
    """
    # TODO: Implement this endpoint
    # 1. Get query parameters from request.args
    # 2. Validate quality_threshold if provided
    # 3. For each metric:
    #    - Calculate trend direction and rate of change
    #    - Identify anomalies (values > 2 standard deviations)
    #    - Detect seasonal patterns if sufficient data
    #    - Calculate confidence scores
    # 4. Format response according to API specification
    
    return jsonify({"data": {}})

@app.route('/api/v1/metric-stats', methods=['GET'])
def get_metric_stats():
    """
    Get statistical information about metrics for dynamic preset generation.
    Returns min, max, mean values for each metric.
    """
    try:
        cursor = mysql.connection.cursor()
        
        # Get statistics for each metric
        cursor.execute("""
            SELECT 
                m.name as metric_name,
                m.display_name,
                m.unit,
                MIN(cd.value) as min_value,
                MAX(cd.value) as max_value,
                AVG(cd.value) as avg_value,
                COUNT(*) as data_count
            FROM climate_data cd
            JOIN metrics m ON cd.metric_id = m.id
            GROUP BY m.id, m.name, m.display_name, m.unit
            ORDER BY m.name
        """)
        
        stats = []
        for row in cursor.fetchall():
            stats.append({
                "metric_name": row[0],
                "display_name": row[1],
                "unit": row[2],
                "min_value": float(row[3]),
                "max_value": float(row[4]),
                "avg_value": float(row[5]),
                "data_count": row[6]
            })
        
        return jsonify({"data": stats})
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if 'cursor' in locals():
            cursor.close()

if __name__ == '__main__':
    app.run(debug=True, port=5001)

# Optional: FastAPI Implementation boilerplate
"""
To implement the API using FastAPI instead of Flask:

from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional, Dict, List, Any
import databases
import os

# Database connection
DATABASE_URL = f"mysql://{os.environ.get('MYSQL_USER', 'root')}:{os.environ.get('MYSQL_PASSWORD', '')}@{os.environ.get('MYSQL_HOST', 'localhost')}/{os.environ.get('MYSQL_DB', 'climate_data')}"
database = databases.Database(DATABASE_URL)

app = FastAPI(title="EcoVision API")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup():
    await database.connect()

@app.on_event("shutdown")
async def shutdown():
    await database.disconnect()

# Implement endpoints following the API specification in docs/api.md
"""