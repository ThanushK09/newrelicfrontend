import React from 'react';
import useNewRelicTracking from '../hooks/useNewRelicTracking';
import ErrorBoundary from './ErrorBoundary';

const Documentation = () => {
  const { trackView } = useNewRelicTracking();

  // Track documentation view
  React.useEffect(() => {
    trackView('documentation');
  }, [trackView]);

  return (
    <ErrorBoundary componentName="Documentation">
      <div className="documentation-container">
        <h1>New Relic Dashboard Documentation</h1>
        
        <section className="doc-section">
          <h2>Overview</h2>
          <p>
            This application demonstrates integration with New Relic for comprehensive monitoring and logging.
            All user interactions, errors, and performance metrics are automatically tracked and sent to the
            New Relic dashboard at <a href="https://one.newrelic.com/" target="_blank" rel="noopener noreferrer">https://one.newrelic.com/</a>.
          </p>
        </section>

        <section className="doc-section">
          <h2>Features</h2>
          <ul>
            <li><strong>Automatic Error Tracking</strong> - All JavaScript errors are captured and reported to New Relic</li>
            <li><strong>User Interaction Logging</strong> - Clicks, page views, and other interactions are tracked</li>
            <li><strong>Performance Monitoring</strong> - Page load times and component rendering performance are measured</li>
            <li><strong>Custom Event Tracking</strong> - Business-specific events can be logged for analysis</li>
            <li><strong>Real-time Dashboards</strong> - Visualize application health and user behavior</li>
          </ul>
        </section>

        <section className="doc-section">
          <h2>Dashboard Components</h2>
          
          <div className="doc-component">
            <h3>Metrics Dashboard</h3>
            <p>
              The main dashboard displays key performance indicators and application health metrics.
              You can filter by time range and metric type to focus on specific areas of interest.
            </p>
            <h4>Features:</h4>
            <ul>
              <li>Real-time metric updates</li>
              <li>Time range selection</li>
              <li>Filtering capabilities</li>
              <li>Visual representations of data</li>
            </ul>
          </div>

          <div className="doc-component">
            <h3>Logs Viewer</h3>
            <p>
              The logs viewer provides detailed information about application events, errors, and user actions.
              You can filter logs by severity, time range, and search for specific content.
            </p>
            <h4>Features:</h4>
            <ul>
              <li>Severity-based filtering (info, warning, error, critical)</li>
              <li>Time range selection</li>
              <li>Full-text search</li>
              <li>Detailed log information</li>
            </ul>
          </div>
        </section>

        <section className="doc-section">
          <h2>Integration with New Relic</h2>
          <p>
            This application uses the New Relic Browser agent to track frontend performance and user interactions.
            The integration is configured in <code>src/services/newRelicService.js</code> and initialized in <code>src/main.jsx</code>.
          </p>
          
          <h3>Key Integration Points:</h3>
          <ul>
            <li><strong>Browser Agent</strong> - Tracks page load times, JavaScript errors, and browser performance</li>
            <li><strong>Custom Events</strong> - Tracks business-specific events and user interactions</li>
            <li><strong>Custom Attributes</strong> - Adds context to events for better analysis</li>
            <li><strong>Error Tracking</strong> - Captures and reports JavaScript errors with stack traces</li>
          </ul>
        </section>

        <section className="doc-section">
          <h2>Viewing Data in New Relic</h2>
          <p>
            To view the data collected by this application, log in to your New Relic account at
            <a href="https://one.newrelic.com/" target="_blank" rel="noopener noreferrer"> https://one.newrelic.com/</a>.
          </p>
          
          <h3>Available Views:</h3>
          <ul>
            <li><strong>Browser</strong> - View page load times, JavaScript errors, and browser performance</li>
            <li><strong>Insights</strong> - Create custom dashboards and queries</li>
            <li><strong>Logs</strong> - View application logs and errors</li>
            <li><strong>APM</strong> - View application performance metrics (if backend is instrumented)</li>
          </ul>
        </section>

        <section className="doc-section">
          <h2>Custom Event Types</h2>
          <p>
            This application logs the following custom event types to New Relic:
          </p>
          
          <table className="doc-table">
            <thead>
              <tr>
                <th>Event Type</th>
                <th>Description</th>
                <th>Attributes</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>UserInteraction</td>
                <td>Tracks user clicks, views, and other interactions</td>
                <td>interactionType, componentName, timestamp</td>
              </tr>
              <tr>
                <td>ApiCall</td>
                <td>Tracks API calls to backend services</td>
                <td>url, method, status, duration, success</td>
              </tr>
              <tr>
                <td>DashboardMetric</td>
                <td>Tracks dashboard-specific metrics</td>
                <td>metricName, value, dimensions</td>
              </tr>
              <tr>
                <td>Error</td>
                <td>Tracks application errors</td>
                <td>message, stack, context</td>
              </tr>
            </tbody>
          </table>
        </section>

        <section className="doc-section">
          <h2>Best Practices</h2>
          <ul>
            <li>Use the provided hooks and components for consistent tracking</li>
            <li>Add meaningful context to events for better analysis</li>
            <li>Create custom dashboards in New Relic for your specific needs</li>
            <li>Set up alerts for critical errors and performance issues</li>
            <li>Regularly review logs and metrics to identify trends</li>
          </ul>
        </section>
      </div>
    </ErrorBoundary>
  );
};

export default Documentation;