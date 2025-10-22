#!/usr/bin/env python3
"""
Database seeding script for EcoVision Climate Data
This script loads the sample data from data/sample_data.json into the MySQL database.
"""

import json
import os
import sys
from flask_mysqldb import MySQL
from flask import Flask

# Add the backend directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

def create_app():
    """Create Flask app with MySQL configuration"""
    app = Flask(__name__)
    
    # MySQL Configuration
    app.config['MYSQL_HOST'] = os.environ.get('MYSQL_HOST', 'localhost')
    app.config['MYSQL_USER'] = os.environ.get('MYSQL_USER', 'root')
    app.config['MYSQL_PASSWORD'] = os.environ.get('MYSQL_PASSWORD', '')
    app.config['MYSQL_DB'] = os.environ.get('MYSQL_DB', 'climate_data')
    
    mysql = MySQL(app)
    return app, mysql

def load_sample_data():
    """Load sample data from JSON file"""
    data_path = os.path.join(os.path.dirname(__file__), '..', 'data', 'sample_data.json')
    
    try:
        with open(data_path, 'r') as f:
            return json.load(f)
    except FileNotFoundError:
        print(f"Error: Could not find sample data file at {data_path}")
        sys.exit(1)
    except json.JSONDecodeError as e:
        print(f"Error: Invalid JSON in sample data file: {e}")
        sys.exit(1)

def clear_existing_data(cursor):
    """Clear existing data from all tables"""
    print("Clearing existing data...")
    
    # Delete in reverse order due to foreign key constraints
    cursor.execute("DELETE FROM climate_data")
    cursor.execute("DELETE FROM metrics")
    cursor.execute("DELETE FROM locations")
    
    # Reset auto-increment counters
    cursor.execute("ALTER TABLE climate_data AUTO_INCREMENT = 1")
    cursor.execute("ALTER TABLE metrics AUTO_INCREMENT = 1")
    cursor.execute("ALTER TABLE locations AUTO_INCREMENT = 1")

def seed_locations(cursor, locations_data):
    """Seed locations table"""
    print(f"Seeding {len(locations_data)} locations...")
    
    for location in locations_data:
        cursor.execute("""
            INSERT INTO locations (id, name, country, latitude, longitude, region)
            VALUES (%s, %s, %s, %s, %s, %s)
        """, (
            location['id'],
            location['name'],
            location['country'],
            location['latitude'],
            location['longitude'],
            location.get('region', '')
        ))

def seed_metrics(cursor, metrics_data):
    """Seed metrics table"""
    print(f"Seeding {len(metrics_data)} metrics...")
    
    for metric in metrics_data:
        cursor.execute("""
            INSERT INTO metrics (id, name, display_name, unit, description)
            VALUES (%s, %s, %s, %s, %s)
        """, (
            metric['id'],
            metric['name'],
            metric['display_name'],
            metric['unit'],
            metric['description']
        ))

def seed_climate_data(cursor, climate_data):
    """Seed climate_data table"""
    print(f"Seeding {len(climate_data)} climate data points...")
    
    for data_point in climate_data:
        cursor.execute("""
            INSERT INTO climate_data (id, location_id, metric_id, date, value, quality)
            VALUES (%s, %s, %s, %s, %s, %s)
        """, (
            data_point['id'],
            data_point['location_id'],
            data_point['metric_id'],
            data_point['date'],
            data_point['value'],
            data_point['quality']
        ))

def verify_data(cursor):
    """Verify that data was inserted correctly"""
    print("\nVerifying data...")
    
    # Check counts
    cursor.execute("SELECT COUNT(*) FROM locations")
    location_count = cursor.fetchone()[0]
    print(f"Locations: {location_count}")
    
    cursor.execute("SELECT COUNT(*) FROM metrics")
    metric_count = cursor.fetchone()[0]
    print(f"Metrics: {metric_count}")
    
    cursor.execute("SELECT COUNT(*) FROM climate_data")
    data_count = cursor.fetchone()[0]
    print(f"Climate data points: {data_count}")
    
    # Show sample data
    cursor.execute("""
        SELECT l.name, m.display_name, cd.date, cd.value, cd.quality
        FROM climate_data cd
        JOIN locations l ON cd.location_id = l.id
        JOIN metrics m ON cd.metric_id = m.id
        ORDER BY cd.id
        LIMIT 5
    """)
    
    print("\nSample data:")
    for row in cursor.fetchall():
        print(f"  {row[0]} - {row[1]}: {row[2]} = {row[3]} ({row[4]})")

def main():
    """Main seeding function"""
    print("🌱 Starting database seeding for EcoVision Climate Data...")
    
    # Create Flask app and MySQL connection
    app, mysql = create_app()
    
    # Load sample data
    sample_data = load_sample_data()
    
    try:
        with app.app_context():
            cursor = mysql.connection.cursor()
            
            # Clear existing data
            clear_existing_data(cursor)
            
            # Seed tables
            seed_locations(cursor, sample_data['locations'])
            seed_metrics(cursor, sample_data['metrics'])
            seed_climate_data(cursor, sample_data['climate_data'])
            
            # Commit changes
            mysql.connection.commit()
            
            # Verify data
            verify_data(cursor)
            
            print("\n✅ Database seeding completed successfully!")
            
    except Exception as e:
        print(f"\n❌ Error seeding database: {e}")
        if mysql.connection:
            mysql.connection.rollback()
        sys.exit(1)
    finally:
        if 'cursor' in locals():
            cursor.close()

if __name__ == "__main__":
    main()
