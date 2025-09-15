import { useState, useEffect } from 'react';
import { getLogs } from '../services/apiService';
import useNewRelicTracking from '../hooks/useNewRelicTracking';
import ErrorBoundary from './ErrorBoundary';

const LogsViewer = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    severity: 'all',
    timeRange: 'last_1_hour',
    search: '',
  });
  const [error, setError] = useState(null);
  
  const { trackView, trackFilter, trackTimeRangeChange, trackError } = useNewRelicTracking();

  useEffect(() => {
    // Track component view in New Relic
    trackView('logsViewer', { initialFilters: filters });
    
    // Fetch logs with initial filters
    fetchLogs();
  }, []);

  // Fetch logs from the API
  const fetchLogs = async () => {
    try {
      setLoading(true);
      
      // In a real app, this would call the API service
      // For now, we'll simulate with mock data
      setTimeout(() => {
        const mockLogs = generateMockLogs(filters);
        setLogs(mockLogs);
        setLoading(false);
      }, 800);
    } catch (err) {
      setError(err.message);
      setLoading(false);
      trackError(err, 'fetchLogs');
    }
  };

  // Handle filter changes
  const handleFilterChange = (filterName, value) => {
    const newFilters = { ...filters, [filterName]: value };
    setFilters(newFilters);
    
    // Track filter change in New Relic
    trackFilter(filterName, { value });
    
    // Refetch logs with new filters
    fetchLogs();
  };

  // Handle time range changes
  const handleTimeRangeChange = (newRange) => {
    setFilters({ ...filters, timeRange: newRange });
    
    // Track time range change in New Relic
    trackTimeRangeChange(newRange, null, null);
    
    // Refetch logs with new time range
    fetchLogs();
  };

  // Handle search input changes
  const handleSearchChange = (e) => {
    setFilters({ ...filters, search: e.target.value });
  };

  // Handle search submission
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    trackFilter('search', { term: filters.search });
    fetchLogs();
  };

  // Generate mock logs for demonstration
  const generateMockLogs = (filters) => {
    const severityLevels = ['info', 'warning', 'error', 'critical'];
    const mockLogs = [];
    const now = new Date();
    
    // Generate between 10-30 log entries
    const numLogs = Math.floor(Math.random() * 20) + 10;
    
    for (let i = 0; i < numLogs; i++) {
      const severity = severityLevels[Math.floor(Math.random() * severityLevels.length)];
      
      // Skip if filtering by severity and doesn't match
      if (filters.severity !== 'all' && filters.severity !== severity) {
        continue;
      }
      
      // Generate timestamp based on time range
      let maxMinutesAgo;
      switch (filters.timeRange) {
        case 'last_15_minutes': maxMinutesAgo = 15; break;
        case 'last_1_hour': maxMinutesAgo = 60; break;
        case 'last_6_hours': maxMinutesAgo = 360; break;
        case 'last_24_hours': maxMinutesAgo = 1440; break;
        case 'last_7_days': maxMinutesAgo = 10080; break;
        default: maxMinutesAgo = 60;
      }
      
      const minutesAgo = Math.floor(Math.random() * maxMinutesAgo);
      const timestamp = new Date(now.getTime() - minutesAgo * 60000);
      
      // Generate log message
      let message;
      switch (severity) {
        case 'info':
          message = 'User logged in successfully';
          break;
        case 'warning':
          message = 'High memory usage detected';
          break;
        case 'error':
          message = 'Failed to connect to database';
          break;
        case 'critical':
          message = 'Application crashed unexpectedly';
          break;
        default:
          message = 'System event occurred';
      }
      
      // Add some variety to messages
      const userId = Math.floor(Math.random() * 1000) + 1;
      const sessionId = Math.random().toString(36).substring(2, 10);
      
      const logEntry = {
        id: i + 1,
        timestamp: timestamp.toISOString(),
        severity,
        message: `${message} (User: ${userId}, Session: ${sessionId})`,
        source: Math.random() > 0.5 ? 'frontend' : 'backend',
        details: {
          userId,
          sessionId,
          browser: 'Chrome',
          os: 'Windows',
        },
      };
      
      // Apply search filter if present
      if (filters.search && !logEntry.message.toLowerCase().includes(filters.search.toLowerCase())) {
        continue;
      }
      
      mockLogs.push(logEntry);
    }
    
    // Sort by timestamp (newest first)
    return mockLogs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  };

  // Format timestamp for display
  const formatTimestamp = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleString();
  };

  // Get CSS class for severity level
  const getSeverityClass = (severity) => {
    switch (severity) {
      case 'info': return 'severity-info';
      case 'warning': return 'severity-warning';
      case 'error': return 'severity-error';
      case 'critical': return 'severity-critical';
      default: return '';
    }
  };

  if (error) {
    return (
      <div className="logs-error">
        <h2>Error loading logs</h2>
        <p>{error}</p>
        <button onClick={fetchLogs}>Retry</button>
      </div>
    );
  }

  return (
    <ErrorBoundary componentName="LogsViewer">
      <div className="logs-viewer">
        <header className="logs-header">
          <h2>Application Logs</h2>
          
          <div className="logs-filters">
            <div className="filter-group">
              <label htmlFor="severity-filter">Severity:</label>
              <select
                id="severity-filter"
                value={filters.severity}
                onChange={(e) => handleFilterChange('severity', e.target.value)}
              >
                <option value="all">All Levels</option>
                <option value="info">Info</option>
                <option value="warning">Warning</option>
                <option value="error">Error</option>
                <option value="critical">Critical</option>
              </select>
            </div>
            
            <div className="filter-group">
              <label htmlFor="time-range-filter">Time Range:</label>
              <select
                id="time-range-filter"
                value={filters.timeRange}
                onChange={(e) => handleTimeRangeChange(e.target.value)}
              >
                <option value="last_15_minutes">Last 15 Minutes</option>
                <option value="last_1_hour">Last 1 Hour</option>
                <option value="last_6_hours">Last 6 Hours</option>
                <option value="last_24_hours">Last 24 Hours</option>
                <option value="last_7_days">Last 7 Days</option>
              </select>
            </div>
            
            <form onSubmit={handleSearchSubmit} className="search-form">
              <input
                type="text"
                placeholder="Search logs..."
                value={filters.search}
                onChange={handleSearchChange}
              />
              <button type="submit">Search</button>
            </form>
          </div>
        </header>

        <div className="logs-container">
          {loading ? (
            <div className="logs-loading">Loading logs...</div>
          ) : logs.length === 0 ? (
            <div className="no-logs">No logs found matching your criteria</div>
          ) : (
            <table className="logs-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Severity</th>
                  <th>Message</th>
                  <th>Source</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id} className={getSeverityClass(log.severity)}>
                    <td>{formatTimestamp(log.timestamp)}</td>
                    <td className="severity-cell">{log.severity}</td>
                    <td>{log.message}</td>
                    <td>{log.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </ErrorBoundary>
  );
};

export default LogsViewer;