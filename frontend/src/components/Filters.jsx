import { useState } from 'react';

function Filters({ locations, metrics, metricStats, filters, onFilterChange, onApplyFilters }) {
  const [localFilters, setLocalFilters] = useState(filters);

  const handleFilterChange = (key, value) => {
    const newFilters = { ...localFilters, [key]: value };
    setLocalFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handleRangeChange = (key, value) => {
    const newFilters = { ...localFilters, [key]: parseFloat(value) || null };
    setLocalFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handleApplyFilters = () => {
    onApplyFilters();
  };

  const handleClearFilters = () => {
    const clearedFilters = {
      locationId: '',
      startDate: '',
      endDate: '',
      metric: '',
      qualityThreshold: '',
      analysisType: 'raw',
      minValue: null,
      maxValue: null,
      showAnomalies: false
    };
    setLocalFilters(clearedFilters);
    onFilterChange(clearedFilters);
    onApplyFilters();
  };

  const applyPreset = (presetType) => {
    let newFilters = { ...localFilters };

    switch (presetType) {
      case 'winter-analysis':
        newFilters = {
          ...newFilters,
          startDate: '2025-01-01',
          endDate: '2025-02-28',
          analysisType: 'raw',
          minValue: null,
          maxValue: null,
          showAnomalies: false
        };
        break;

      case 'quality-focus':
        newFilters = {
          ...newFilters,
          qualityThreshold: 'good',
          analysisType: 'raw',
          minValue: null,
          maxValue: null,
          showAnomalies: false
        };
        break;

      case 'anomaly-hunt':
        newFilters = {
          ...newFilters,
          showAnomalies: true,
          analysisType: 'raw',
          qualityThreshold: '',
          minValue: null,
          maxValue: null
        };
        break;

      default:
        return;
    }

    setLocalFilters(newFilters);
    onFilterChange(newFilters);
    onApplyFilters();
  };

  const applyComparison = (comparisonType) => {
    let newFilters = { ...localFilters };

    switch (comparisonType) {
      case 'temperature-comparison':
        newFilters = {
          ...newFilters,
          metric: 'temperature',
          analysisType: 'raw',
          qualityThreshold: '',
          minValue: null,
          maxValue: null,
          showAnomalies: false,
          startDate: '',
          endDate: ''
        };
        break;

      case 'precipitation-comparison':
        newFilters = {
          ...newFilters,
          metric: 'precipitation',
          analysisType: 'raw',
          qualityThreshold: '',
          minValue: null,
          maxValue: null,
          showAnomalies: false,
          startDate: '',
          endDate: ''
        };
        break;

      case 'location-comparison':
        newFilters = {
          ...newFilters,
          analysisType: 'raw',
          metric: '',
          qualityThreshold: '',
          minValue: null,
          maxValue: null,
          showAnomalies: false,
          startDate: '',
          endDate: ''
        };
        break;

      case 'seasonal-comparison':
        newFilters = {
          ...newFilters,
          startDate: '2025-01-01',
          endDate: '2025-04-30',
          analysisType: 'raw',
          qualityThreshold: '',
          minValue: null,
          maxValue: null,
          showAnomalies: false
        };
        break;

      default:
        return;
    }

    setLocalFilters(newFilters);
    onFilterChange(newFilters);
    onApplyFilters();
  };

  const qualityOptions = [
    { value: '', label: 'All Qualities' },
    { value: 'excellent', label: 'Excellent' },
    { value: 'good', label: 'Good' },
    { value: 'questionable', label: 'Questionable' },
    { value: 'poor', label: 'Poor' }
  ];

  const analysisTypes = [
    { value: 'raw', label: 'Raw Data' },
    { value: 'trends', label: 'Trend Analysis' },
    { value: 'weighted', label: 'Quality Weighted' }
  ];

  // Dynamic preset values based on actual metric statistics
  const getPresetValue = (presetType, metric) => {
    const metricStat = metricStats.find(stat => stat.metric_name === metric);
    if (!metricStat) return 0;

    const { min_value, max_value, avg_value } = metricStat;
    const range = max_value - min_value;

    switch (presetType) {
      case 'high':
        return Math.round(avg_value + (range * 0.2)); // 20% above average
      case 'low':
        return Math.round(avg_value - (range * 0.2)); // 20% below average
      case 'extreme-high':
        return Math.round(max_value - (range * 0.1)); // Top 10% of range
      case 'extreme-low':
        return Math.round(min_value + (range * 0.1)); // Bottom 10% of range
      default:
        return 0;
    }
  };

  const getPresetLabel = (presetType, metric) => {
    const metricStat = metricStats.find(stat => stat.metric_name === metric);
    if (!metricStat) return 'N/A';

    const unit = metricStat.unit;
    const value = getPresetValue(presetType, metric);

    if (presetType === 'high' || presetType === 'extreme-high') {
      return `${value}${unit}+`;
    } else {
      return `${value}${unit} and below`;
    }
  };

  const getSmartSuggestions = () => {
    const suggestions = [];

    // If user has selected a specific location, suggest comparing with others
    if (localFilters.locationId && !localFilters.metric) {
      suggestions.push({
        title: "Compare with Other Locations",
        description: "See how this location compares to others for the same metrics",
        action: () => {
          const newFilters = { ...localFilters, locationId: '' };
          setLocalFilters(newFilters);
          onFilterChange(newFilters);
          onApplyFilters();
        }
      });
    }

    // If user has selected temperature, suggest precipitation analysis
    if (localFilters.metric === 'temperature') {
      suggestions.push({
        title: "Analyze Precipitation Patterns",
        description: "Temperature and precipitation often correlate - check precipitation data",
        action: () => {
          const newFilters = { ...localFilters, metric: 'precipitation' };
          setLocalFilters(newFilters);
          onFilterChange(newFilters);
          onApplyFilters();
        }
      });
    }

    // If user has selected precipitation, suggest temperature analysis
    if (localFilters.metric === 'precipitation') {
      suggestions.push({
        title: "Analyze Temperature Patterns",
        description: "Precipitation and temperature often correlate - check temperature data",
        action: () => {
          const newFilters = { ...localFilters, metric: 'temperature' };
          setLocalFilters(newFilters);
          onFilterChange(newFilters);
          onApplyFilters();
        }
      });
    }

    // If user has date range, suggest anomaly detection
    if (localFilters.startDate && localFilters.endDate && !localFilters.showAnomalies) {
      suggestions.push({
        title: "Look for Anomalies",
        description: "Enable anomaly detection to find unusual patterns in your selected timeframe",
        action: () => {
          const newFilters = { ...localFilters, showAnomalies: true };
          setLocalFilters(newFilters);
          onFilterChange(newFilters);
          onApplyFilters();
        }
      });
    }

    // If user has quality filter, suggest expanding to see all data
    if (localFilters.qualityThreshold && localFilters.qualityThreshold !== 'excellent') {
      suggestions.push({
        title: "Include All Quality Levels",
        description: "Expand your analysis to include all data quality levels for broader insights",
        action: () => {
          const newFilters = { ...localFilters, qualityThreshold: '' };
          setLocalFilters(newFilters);
          onFilterChange(newFilters);
          onApplyFilters();
        }
      });
    }

    return suggestions;
  };

  const applySuggestion = (suggestion) => {
    suggestion.action();
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-eco-primary">Filter Data</h2>
        <div className="flex gap-2">
          <button
            onClick={handleApplyFilters}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Apply Filters
          </button>
          <button
            onClick={handleClearFilters}
            className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition-colors"
          >
            Clear All
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Location Filter */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Location
          </label>
          <select
            value={localFilters.locationId}
            onChange={(e) => handleFilterChange('locationId', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Locations</option>
            {locations.map((location) => (
              <option key={location.id} value={location.id}>
                {location.name}, {location.country}
              </option>
            ))}
          </select>
        </div>

        {/* Metric Filter */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Metric
          </label>
          <select
            value={localFilters.metric}
            onChange={(e) => handleFilterChange('metric', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Metrics</option>
            {metrics.map((metric) => (
              <option key={metric.id} value={metric.name}>
                {metric.display_name}
              </option>
            ))}
          </select>
        </div>

        {/* Quality Threshold Filter */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Quality Threshold
          </label>
          <select
            value={localFilters.qualityThreshold}
            onChange={(e) => handleFilterChange('qualityThreshold', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {qualityOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Start Date Filter */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Start Date
          </label>
          <input
            type="date"
            value={localFilters.startDate}
            onChange={(e) => handleFilterChange('startDate', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* End Date Filter */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            End Date
          </label>
          <input
            type="date"
            value={localFilters.endDate}
            onChange={(e) => handleFilterChange('endDate', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Analysis Type Filter */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Analysis Type
          </label>
          <select
            value={localFilters.analysisType}
            onChange={(e) => handleFilterChange('analysisType', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {analysisTypes.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Filter Presets Section */}
      <div className="mt-6 border-t pt-4">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">🎯 Quick Analysis Presets</h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <button
            onClick={() => applyPreset('winter-analysis')}
            className="p-4 bg-blue-50 border-2 border-blue-200 rounded-lg hover:bg-blue-100 transition-colors text-left"
          >
            <div className="flex items-center mb-2">
              <span className="text-2xl mr-2">❄️</span>
              <h4 className="font-semibold text-blue-800">Winter Analysis</h4>
            </div>
            <p className="text-sm text-blue-600">
              Focus on winter months (Jan-Feb) with temperature and precipitation data
            </p>
          </button>

          <button
            onClick={() => applyPreset('quality-focus')}
            className="p-4 bg-green-50 border-2 border-green-200 rounded-lg hover:bg-green-100 transition-colors text-left"
          >
            <div className="flex items-center mb-2">
              <span className="text-2xl mr-2">⭐</span>
              <h4 className="font-semibold text-green-800">Quality Focus</h4>
            </div>
            <p className="text-sm text-green-600">
              Show only high-quality data (excellent & good ratings)
            </p>
          </button>

          <button
            onClick={() => applyPreset('anomaly-hunt')}
            className="p-4 bg-red-50 border-2 border-red-200 rounded-lg hover:bg-red-100 transition-colors text-left"
          >
            <div className="flex items-center mb-2">
              <span className="text-2xl mr-2">🔍</span>
              <h4 className="font-semibold text-red-800">Anomaly Hunt</h4>
            </div>
            <p className="text-sm text-red-600">
              Discover unusual data points and statistical outliers
            </p>
          </button>
        </div>
      </div>

      {/* Quick Comparison Mode Section */}
      <div className="mt-6 border-t pt-4">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">⚡ Quick Comparison Mode</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <button
            onClick={() => applyComparison('temperature-comparison')}
            className="p-3 bg-orange-50 border-2 border-orange-200 rounded-lg hover:bg-orange-100 transition-colors text-left"
          >
            <div className="flex items-center mb-1">
              <span className="text-xl mr-2">🌡️</span>
              <h4 className="font-semibold text-orange-800">Temperature Comparison</h4>
            </div>
            <p className="text-sm text-orange-600">Compare temperature across all locations</p>
          </button>

          <button
            onClick={() => applyComparison('precipitation-comparison')}
            className="p-3 bg-cyan-50 border-2 border-cyan-200 rounded-lg hover:bg-cyan-100 transition-colors text-left"
          >
            <div className="flex items-center mb-1">
              <span className="text-xl mr-2">🌧️</span>
              <h4 className="font-semibold text-cyan-800">Precipitation Comparison</h4>
            </div>
            <p className="text-sm text-cyan-600">Compare precipitation across all locations</p>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => applyComparison('location-comparison')}
            className="p-3 bg-purple-50 border-2 border-purple-200 rounded-lg hover:bg-purple-100 transition-colors text-left"
          >
            <div className="flex items-center mb-1">
              <span className="text-xl mr-2">🏙️</span>
              <h4 className="font-semibold text-purple-800">Location Comparison</h4>
            </div>
            <p className="text-sm text-purple-600">Compare all metrics for specific locations</p>
          </button>

          <button
            onClick={() => applyComparison('seasonal-comparison')}
            className="p-3 bg-indigo-50 border-2 border-indigo-200 rounded-lg hover:bg-indigo-100 transition-colors text-left"
          >
            <div className="flex items-center mb-1">
              <span className="text-xl mr-2">📅</span>
              <h4 className="font-semibold text-indigo-800">Seasonal Comparison</h4>
            </div>
            <p className="text-sm text-indigo-600">Compare winter vs spring data patterns</p>
          </button>
        </div>
      </div>

      {/* Advanced Filters Section */}
      <div className="mt-6 border-t pt-4">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Advanced Filters</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Value Range Filters */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Min Value
            </label>
            <input
              type="number"
              step="0.1"
              placeholder="Min value"
              value={localFilters.minValue || ''}
              onChange={(e) => handleRangeChange('minValue', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Max Value
            </label>
            <input
              type="number"
              step="0.1"
              placeholder="Max value"
              value={localFilters.maxValue || ''}
              onChange={(e) => handleRangeChange('maxValue', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Anomaly Detection Toggle */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Show Only Anomalies
            </label>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="showAnomalies"
                checked={localFilters.showAnomalies || false}
                onChange={(e) => handleFilterChange('showAnomalies', e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="showAnomalies" className="text-sm text-gray-700">
                Highlight unusual data points
              </label>
            </div>
          </div>

          {/* Dynamic Value Presets */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Quick Presets
            </label>
            <select
              value=""
              onChange={(e) => {
                const preset = e.target.value;
                if (preset === 'high') {
                  handleRangeChange('minValue', getPresetValue('high', localFilters.metric));
                  handleRangeChange('maxValue', null);
                } else if (preset === 'low') {
                  handleRangeChange('minValue', null);
                  handleRangeChange('maxValue', getPresetValue('low', localFilters.metric));
                } else if (preset === 'extreme-high') {
                  handleRangeChange('minValue', getPresetValue('extreme-high', localFilters.metric));
                  handleRangeChange('maxValue', null);
                } else if (preset === 'extreme-low') {
                  handleRangeChange('minValue', null);
                  handleRangeChange('maxValue', getPresetValue('extreme-low', localFilters.metric));
                }
                e.target.value = '';
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select preset...</option>
              {localFilters.metric ? (
                <>
                  <option value="high">High Values ({getPresetLabel('high', localFilters.metric)})</option>
                  <option value="low">Low Values ({getPresetLabel('low', localFilters.metric)})</option>
                  <option value="extreme-high">Extreme High ({getPresetLabel('extreme-high', localFilters.metric)})</option>
                  <option value="extreme-low">Extreme Low ({getPresetLabel('extreme-low', localFilters.metric)})</option>
                </>
              ) : (
                <option value="" disabled>Select a metric first</option>
              )}
            </select>
          </div>
        </div>
      </div>

      {/* Filter Summary */}
      <div className="mt-4 p-3 bg-gray-50 rounded-md">
        <h3 className="text-sm font-medium text-gray-700 mb-2">Active Filters:</h3>
        <div className="flex flex-wrap gap-2">
          {localFilters.locationId && (
            <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
              Location: {locations.find(l => l.id.toString() === localFilters.locationId)?.name}
            </span>
          )}
          {localFilters.metric && (
            <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
              Metric: {metrics.find(m => m.name === localFilters.metric)?.display_name}
            </span>
          )}
          {localFilters.qualityThreshold && (
            <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">
              Quality: {qualityOptions.find(q => q.value === localFilters.qualityThreshold)?.label}
            </span>
          )}
          {localFilters.startDate && (
            <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full">
              From: {localFilters.startDate}
            </span>
          )}
          {localFilters.endDate && (
            <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full">
              To: {localFilters.endDate}
            </span>
          )}
          <span className="px-2 py-1 bg-indigo-100 text-indigo-800 text-xs rounded-full">
            Analysis: {analysisTypes.find(a => a.value === localFilters.analysisType)?.label}
          </span>
          {localFilters.minValue && (
            <span className="px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded-full">
              Min: {localFilters.minValue}
            </span>
          )}
          {localFilters.maxValue && (
            <span className="px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded-full">
              Max: {localFilters.maxValue}
            </span>
          )}
          {localFilters.showAnomalies && (
            <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">
              Anomalies Only
            </span>
          )}
        </div>
      </div>

      {/* Smart Suggestions Section */}
      {getSmartSuggestions().length > 0 && (
        <div className="mt-6 border-t pt-4">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">💡 Smart Suggestions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {getSmartSuggestions().map((suggestion, index) => (
              <button
                key={index}
                onClick={() => applySuggestion(suggestion)}
                className="p-3 bg-yellow-50 border-2 border-yellow-200 rounded-lg hover:bg-yellow-100 transition-colors text-left"
              >
                <div className="flex items-center mb-1">
                  <span className="text-lg mr-2">💡</span>
                  <h4 className="font-semibold text-yellow-800">{suggestion.title}</h4>
                </div>
                <p className="text-sm text-yellow-600">{suggestion.description}</p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default Filters;