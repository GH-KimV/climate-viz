import { useState, useEffect } from 'react';
import Filters from './components/Filters';
import ChartContainer from './components/ChartContainer';
import TrendAnalysis from './components/TrendAnalysis';
import QualityIndicator from './components/QualityIndicator';
import { getLocations, getMetrics, getClimateData, getClimateSummary, getTrendAnalysis, getMetricStats } from './api';

function App() {
  const [locations, setLocations] = useState([]);
  const [metrics, setMetrics] = useState([]);
  const [metricStats, setMetricStats] = useState([]);
  const [climateData, setClimateData] = useState([]);
  const [trendData, setTrendData] = useState(null);
  const [summaryData, setSummaryData] = useState(null);
  const [filters, setFilters] = useState({
    locationId: '',
    startDate: '',
    endDate: '',
    metric: '',
    qualityThreshold: '',
    analysisType: 'raw',
    minValue: null,
    maxValue: null,
    showAnomalies: false
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load locations, metrics, and metric stats on component mount
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        setLoading(true);
        const [locationsResponse, metricsResponse, statsResponse] = await Promise.all([
          getLocations(),
          getMetrics(),
          getMetricStats()
        ]);

        setLocations(locationsResponse.data);
        setMetrics(metricsResponse.data);
        setMetricStats(statsResponse.data);
      } catch (error) {
        console.error('Error loading initial data:', error);
        setError('Failed to load locations and metrics');
      } finally {
        setLoading(false);
      }
    };

    loadInitialData();
  }, []);

  // Fetch data based on current filters
  const fetchData = async () => {
    setLoading(true);
    setError(null);

    try {
      const { analysisType, ...filterParams } = filters;

      switch (analysisType) {
        case 'trends':
          const trendsResponse = await getTrendAnalysis(filterParams);
          setTrendData(trendsResponse.data);
          setClimateData([]);
          setSummaryData(null);
          break;

        case 'weighted':
          const summaryResponse = await getClimateSummary(filterParams);
          setSummaryData(summaryResponse.data);
          setClimateData([]);
          setTrendData(null);
          break;

        default: // 'raw'
          const climateResponse = await getClimateData(filterParams);
          setClimateData(climateResponse.data);
          setTrendData(null);
          setSummaryData(null);
          break;
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      setError('Failed to fetch data. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <header className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-eco-primary mb-2">
          EcoVision: Climate Visualizer
        </h1>
        <p className="text-gray-600 italic">
          Transforming climate data into actionable insights for a sustainable future
        </p>
      </header>

      {error && (
        <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-md">
          <strong>Error:</strong> {error}
        </div>
      )}

      <Filters
        locations={locations}
        metrics={metrics}
        metricStats={metricStats}
        filters={filters}
        onFilterChange={setFilters}
        onApplyFilters={fetchData}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        {filters.analysisType === 'trends' ? (
          <TrendAnalysis
            data={trendData}
            loading={loading}
          />
        ) : filters.analysisType === 'weighted' ? (
          <div className="lg:col-span-2">
            <ChartContainer
              title="Quality Weighted Summary"
              loading={loading}
              chartType="bar"
              data={summaryData ? Object.values(summaryData).flat() : []}
              showQuality={false}
            />
          </div>
        ) : (
          <>
            <ChartContainer
              title="Climate Trends"
              loading={loading}
              chartType="line"
              data={climateData}
              showQuality={true}
            />
            <ChartContainer
              title="Quality Distribution"
              loading={loading}
              chartType="bar"
              data={climateData}
              showQuality={true}
            />
          </>
        )}
      </div>

      {climateData.length > 0 && (
        <QualityIndicator
          data={climateData}
          className="mt-6"
        />
      )}
    </div>
  );
}

export default App;