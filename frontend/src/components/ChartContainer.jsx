// src/components/ChartContainer.jsx
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

// Location color mapping - consistent colors for each location
const locationColors = {
  'Irvine': 'rgba(34, 197, 94, 0.7)',    // green
  'London': 'rgba(59, 130, 246, 0.7)',   // blue
  'Tokyo': 'rgba(239, 68, 68, 0.7)'      // red
};

// Anomaly highlighting
const anomalyColor = 'rgba(255, 0, 255, 1.0)'; // bright magenta for anomalies

// Quality color mapping
const qualityColors = {
  excellent: 'rgba(34, 197, 94, 0.7)',  // green
  good: 'rgba(59, 130, 246, 0.7)',      // blue
  questionable: 'rgba(234, 179, 8, 0.7)', // yellow
  poor: 'rgba(239, 68, 68, 0.7)'        // red
};

function ChartContainer({ title, loading, chartType, data, showQuality = false }) {
  if (loading) {
    return (
      <div className="bg-white p-4 rounded-lg shadow-md h-96">
        <h2 className="text-xl font-semibold text-eco-primary mb-4">{title}</h2>
        <div className="flex items-center justify-center h-full">
          <p className="text-gray-500">Loading data...</p>
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="bg-white p-4 rounded-lg shadow-md h-96">
        <h2 className="text-xl font-semibold text-eco-primary mb-4">{title}</h2>
        <div className="flex items-center justify-center h-full">
          <p className="text-gray-500">No data available. Please apply filters to see visualizations.</p>
        </div>
      </div>
    );
  }

  // Prepare chart data - group by metric if multiple metrics exist
  const metrics = [...new Set(data.map(item => item.metric))];
  const locations = [...new Set(data.map(item => item.location_name))];
  const dates = [...new Set(data.map(item => item.date))].sort();

  // If multiple metrics, we need to handle them differently
  const hasMultipleMetrics = metrics.length > 1;

  const datasets = locations.map(location => {
    const locationData = data.filter(item => item.location_name === location);
    const color = locationColors[location] || 'rgba(128, 128, 128, 0.7)'; // fallback gray color

    // Generate colors for each point (quality-based or anomaly-based)
    const pointColors = dates.map(date => {
      const point = locationData.find(item => item.date === date);
      if (!point) return color;

      if (point.is_anomaly) {
        return anomalyColor;
      } else if (showQuality) {
        return qualityColors[point.quality];
      } else {
        return color;
      }
    });

    // Create dataset label - include metric if multiple metrics
    const datasetLabel = hasMultipleMetrics
      ? `${location} (${locationData[0]?.metric || 'mixed'})`
      : location;

    return {
      label: datasetLabel,
      data: dates.map(date => {
        const point = locationData.find(item => item.date === date);
        return point ? point.value : null;
      }),
      borderColor: pointColors,
      backgroundColor: pointColors,
      pointBackgroundColor: pointColors,
      pointBorderColor: pointColors,
      pointRadius: dates.map(date => {
        const point = locationData.find(item => item.date === date);
        return point && point.is_anomaly ? 8 : 4; // Larger points for anomalies
      }),
      borderWidth: 2,
      tension: 0.1
    };
  });

  // Get the unit for the current metric (if all data points have the same metric)
  const getCurrentUnit = () => {
    if (data.length === 0) return '';
    const firstMetric = data[0].metric;
    const allSameMetric = data.every(item => item.metric === firstMetric);
    return allSameMetric ? data[0].unit : 'mixed units';
  };

  const currentUnit = getCurrentUnit();

  const chartData = {
    labels: dates,
    datasets
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
      tooltip: {
        callbacks: {
          afterLabel: function (context) {
            const dataPoint = data.find(item =>
              item.location_name === context.dataset.label &&
              item.date === context.label
            );

            if (dataPoint) {
              let info = [];

              if (showQuality) {
                info.push(`Quality: ${dataPoint.quality}`);
              }

              if (dataPoint.is_anomaly) {
                info.push(`🚨 ANOMALY DETECTED!`);
                if (dataPoint.z_score) {
                  info.push(`Z-Score: ${dataPoint.z_score}`);
                }
                if (dataPoint.deviation_from_mean) {
                  info.push(`Deviation: ${dataPoint.deviation_from_mean > 0 ? '+' : ''}${dataPoint.deviation_from_mean}`);
                }
              }

              return info;
            }

            return '';
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: `Value${currentUnit ? ` (${currentUnit})` : ''}`
        }
      },
      x: {
        title: {
          display: true,
          text: 'Date'
        }
      }
    }
  };

  // Generate dynamic title with metric info
  const getDynamicTitle = () => {
    if (!title || data.length === 0) return title;

    const firstMetric = data[0].metric;
    const allSameMetric = data.every(item => item.metric === firstMetric);

    if (allSameMetric) {
      const metricNames = {
        temperature: 'Temperature',
        precipitation: 'Precipitation'
      };
      const metricName = metricNames[firstMetric] || firstMetric;
      return `${title} - ${metricName}`;
    } else if (hasMultipleMetrics) {
      return `${title} - Multiple Metrics`;
    }

    return title;
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow-md h-96">
      <h2 className="text-xl font-semibold text-eco-primary mb-4">{getDynamicTitle()}</h2>
      <div className="h-5/6">
        {chartType === 'line' ? (
          <Line data={chartData} options={chartOptions} />
        ) : (
          <Bar data={chartData} options={chartOptions} />
        )}
      </div>
    </div>
  );
}

export default ChartContainer;