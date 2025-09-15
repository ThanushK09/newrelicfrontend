import { useState, useEffect } from 'react';
import useNewRelicTracking from '../hooks/useNewRelicTracking';

// A component to visualize New Relic metrics in a chart format
const MetricsChart = ({ metricName, timeRange, height = 300 }) => {
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const { trackView, trackError } = useNewRelicTracking();

  useEffect(() => {
    // Track component view in New Relic
    trackView('metricsChart', { metricName, timeRange });
    
    // Fetch chart data
    fetchChartData();
  }, [metricName, timeRange]);

  const fetchChartData = async () => {
    try {
      setLoading(true);
      // In a real app, this would be an API call to your backend
      // For now, we'll simulate with mock data
      setTimeout(() => {
        const mockData = generateMockChartData(metricName, timeRange);
        setChartData(mockData);
        setLoading(false);
      }, 800);
    } catch (error) {
      trackError(error, 'fetchChartData');
      setLoading(false);
      console.error('Error fetching chart data:', error);
    }
  };

  // Generate mock chart data for demonstration
  const generateMockChartData = (metric, range) => {
    const dataPoints = [];
    const now = new Date();
    let numPoints = 24;
    
    // Determine number of data points based on time range
    switch (range) {
      case 'last_15_minutes':
        numPoints = 15;
        break;
      case 'last_1_hour':
        numPoints = 60;
        break;
      case 'last_6_hours':
        numPoints = 72;
        break;
      case 'last_24_hours':
        numPoints = 96;
        break;
      case 'last_7_days':
        numPoints = 168;
        break;
      default:
        numPoints = 24;
    }
    
    // Generate data points
    for (let i = 0; i < numPoints; i++) {
      const timestamp = new Date(now.getTime() - (numPoints - i) * (60000)); // Go back in time
      
      // Generate different patterns based on metric name
      let value;
      if (metric === 'CPU Usage' || metric === 'Memory Usage') {
        // CPU and Memory tend to spike and fall
        value = 30 + Math.sin(i / 5) * 30 + Math.random() * 20;
      } else if (metric === 'Response Time') {
        // Response time might have occasional spikes
        value = 100 + Math.random() * 50;
        if (i % 10 === 0) value += 200; // Occasional spike
      } else if (metric === 'Error Rate') {
        // Error rate is usually low with occasional spikes
        value = Math.random() * 2;
        if (i % 15 === 0) value += 3; // Occasional error spike
      } else if (metric === 'Throughput') {
        // Throughput follows daily patterns
        value = 400 + Math.sin(i / 12) * 300 + Math.random() * 100;
      } else {
        // Default random pattern
        value = Math.random() * 100;
      }
      
      dataPoints.push({
        timestamp: timestamp.toISOString(),
        value: Math.max(0, Math.round(value * 10) / 10) // Ensure non-negative and round to 1 decimal
      });
    }
    
    return dataPoints;
  };

  // Simple SVG line chart renderer
  const renderChart = () => {
    if (chartData.length === 0) return null;
    
    const values = chartData.map(point => point.value);
    const maxValue = Math.max(...values) * 1.1; // Add 10% padding
    const minValue = Math.min(0, Math.min(...values) * 0.9); // Ensure we include zero
    
    const width = 800;
    const chartHeight = height - 40; // Leave room for labels
    
    // Create points for the line
    const points = chartData.map((point, index) => {
      const x = (index / (chartData.length - 1)) * width;
      const y = chartHeight - ((point.value - minValue) / (maxValue - minValue)) * chartHeight;
      return `${x},${y}`;
    }).join(' ');
    
    return (
      <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
        {/* Y-axis grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map(ratio => {
          const y = chartHeight - (ratio * chartHeight);
          const value = minValue + ratio * (maxValue - minValue);
          return (
            <g key={`grid-${ratio}`}>
              <line 
                x1="0" 
                y1={y} 
                x2={width} 
                y2={y} 
                stroke="#e0e0e0" 
                strokeWidth="1"
              />
              <text x="5" y={y - 5} fontSize="12" fill="#666">
                {value.toFixed(1)}
              </text>
            </g>
          );
        })}
        
        {/* Line chart */}
        <polyline
          fill="none"
          stroke="#2196f3"
          strokeWidth="2"
          points={points}
        />
        
        {/* Data points */}
        {chartData.map((point, index) => {
          const x = (index / (chartData.length - 1)) * width;
          const y = chartHeight - ((point.value - minValue) / (maxValue - minValue)) * chartHeight;
          return (
            <circle
              key={`point-${index}`}
              cx={x}
              cy={y}
              r="3"
              fill="#2196f3"
            />
          );
        })}
        
        {/* X-axis labels (show only a few for readability) */}
        {chartData.filter((_, i) => i % Math.ceil(chartData.length / 5) === 0).map((point, index) => {
          const x = (index * Math.ceil(chartData.length / 5)) / (chartData.length - 1) * width;
          const date = new Date(point.timestamp);
          const label = `${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}`;
          return (
            <text 
              key={`label-${index}`}
              x={x} 
              y={height - 5} 
              fontSize="12" 
              fill="#666"
              textAnchor="middle"
            >
              {label}
            </text>
          );
        })}
      </svg>
    );
  };

  return (
    <div className="metrics-chart">
      <h3>{metricName}</h3>
      {loading ? (
        <div className="chart-loading">Loading chart data...</div>
      ) : (
        <div className="chart-container">
          {renderChart()}
        </div>
      )}
    </div>
  );
};

export default MetricsChart;