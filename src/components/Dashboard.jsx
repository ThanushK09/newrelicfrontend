import { useState, useEffect } from 'react';
import useNewRelicTracking from '../hooks/useNewRelicTracking';
import ErrorBoundary from './ErrorBoundary';

// Dashboard component for displaying New Relic metrics
const Dashboard = () => {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('last_1_hour');
  const [error, setError] = useState(null);
  
  const { trackView, trackFilter, trackTimeRangeChange, trackError } = useNewRelicTracking();

  // Track dashboard view on component mount
  useEffect(() => {
    trackView('dashboard', { initialTimeRange: timeRange });
    fetchMetrics(timeRange);
  }, []);

  // Handle time range changes
  const handleTimeRangeChange = (newRange) => {
    setTimeRange(newRange);
    setLoading(true);

    // Track the time range change in New Relic
    trackTimeRangeChange(newRange, null, null);

    // Fetch new metrics based on time range
    fetchMetrics(newRange);
  };

  // Fetch metrics from backend
  const fetchMetrics = async () => {
    try {
      const res = await fetch("http://localhost:3000/api/metrics");
      if (!res.ok) throw new Error(`Failed to fetch: ${res.status}`);
      const data = await res.json();
      setMetrics(data);
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
      trackError(err, 'fetchMetrics');
    }
  };

  // Apply filters to metrics
  const applyFilter = (filterType, value) => {
    trackFilter(filterType, { value });
    console.log(`Filter applied: ${filterType} = ${value}`);
  };

  if (error) {
    return (
      <div className="dashboard-error">
        <h2>Error loading dashboard</h2>
        <p>{error}</p>
        <button onClick={() => fetchMetrics(timeRange)}>Retry</button>
      </div>
    );
  }

  return (
    <ErrorBoundary componentName="Dashboard">
      <div className="dashboard-container">
        <header className="dashboard-header">
          <h1>New Relic Dashboard</h1>
          <div className="time-range-selector">
            <label htmlFor="time-range">Time Range:</label>
            <select 
              id="time-range" 
              value={timeRange} 
              onChange={(e) => handleTimeRangeChange(e.target.value)}
            >
              <option value="last_15_minutes">Last 15 Minutes</option>
              <option value="last_1_hour">Last 1 Hour</option>
              <option value="last_6_hours">Last 6 Hours</option>
              <option value="last_24_hours">Last 24 Hours</option>
              <option value="last_7_days">Last 7 Days</option>
            </select>
          </div>
        </header>

        <div className="dashboard-filters">
          <button onClick={() => applyFilter('status', 'error')}>Show Errors</button>
          <button onClick={() => applyFilter('status', 'warning')}>Show Warnings</button>
          <button onClick={() => applyFilter('status', 'all')}>Show All</button>
        </div>

        <div className="metrics-grid">
          {loading ? (
            <div className="loading-spinner">Loading metrics...</div>
          ) : (
            metrics && (
              <>
                <div className="metric-card">
                  <h3>CPU Usage</h3>
                  <div className="metric-value">
                    {metrics.cpu !== null ? metrics.cpu.toFixed(2) + "%" : "N/A"}
                  </div>
                </div>
                <div className="metric-card">
                  <h3>Memory Usage</h3>
                  <div className="metric-value">
                    {metrics.memory !== null ? metrics.memory.toFixed(2) + "%" : "N/A"}
                  </div>
                </div>
                <div className="metric-card">
                  <h3>Response Time</h3>
                  <div className="metric-value">
                    {metrics.responseTime !== null ? metrics.responseTime + " ms" : "N/A"}
                  </div>
                </div>
                <div className="metric-card">
                  <h3>Error Rate</h3>
                  <div className="metric-value">
                    {metrics.errorRate !== null ? metrics.errorRate + "%" : "N/A"}
                  </div>
                </div>
                <div className="metric-card">
                  <h3>Throughput</h3>
                  <div className="metric-value">
                    {metrics.throughput !== null ? metrics.throughput + " req/s" : "N/A"}
                  </div>
                </div>
              </>
            )
          )}
        </div>
      </div>
    </ErrorBoundary>
  );
};

export default Dashboard;
