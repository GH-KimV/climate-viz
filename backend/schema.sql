-- EcoVision Climate Data Database Schema
-- This file contains the database schema for the climate data application

USE climate_data;

-- Locations table
CREATE TABLE IF NOT EXISTS locations (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    country VARCHAR(100) NOT NULL,
    latitude DECIMAL(10, 7) NOT NULL,
    longitude DECIMAL(10, 7) NOT NULL,
    region VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_name (name),
    INDEX idx_country (country),
    INDEX idx_coordinates (latitude, longitude)
);

-- Metrics table
CREATE TABLE IF NOT EXISTS metrics (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(50) NOT NULL UNIQUE,
    display_name VARCHAR(100) NOT NULL,
    unit VARCHAR(20) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_name (name)
);

-- Climate data table
CREATE TABLE IF NOT EXISTS climate_data (
    id INT PRIMARY KEY AUTO_INCREMENT,
    location_id INT NOT NULL,
    metric_id INT NOT NULL,
    date DATE NOT NULL,
    value DECIMAL(10, 3) NOT NULL,
    quality ENUM('excellent', 'good', 'questionable', 'poor') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (location_id) REFERENCES locations(id) ON DELETE CASCADE,
    FOREIGN KEY (metric_id) REFERENCES metrics(id) ON DELETE CASCADE,
    INDEX idx_location_metric (location_id, metric_id),
    INDEX idx_date (date),
    INDEX idx_quality (quality),
    INDEX idx_location_date (location_id, date),
    INDEX idx_metric_date (metric_id, date),
    UNIQUE KEY unique_measurement (location_id, metric_id, date)
);

-- Add some helpful views for common queries
CREATE OR REPLACE VIEW climate_data_view AS
SELECT 
    cd.id,
    cd.location_id,
    l.name as location_name,
    l.country,
    l.latitude,
    l.longitude,
    l.region,
    cd.metric_id,
    m.name as metric_name,
    m.display_name,
    m.unit,
    m.description,
    cd.date,
    cd.value,
    cd.quality,
    cd.created_at,
    cd.updated_at
FROM climate_data cd
JOIN locations l ON cd.location_id = l.id
JOIN metrics m ON cd.metric_id = m.id;
