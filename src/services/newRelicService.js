/**
 * New Relic Browser Agent Service
 * Works with the browser agent loaded via script tags in index.html
 * No initialization needed - agent is already loaded
 */

/**
 * Check if browser agent is available
 */
const isAgentAvailable = () => {
  return typeof window !== 'undefined' && window.newrelic;
};

/**
 * Initialize New Relic (no-op since agent is loaded via script)
 */
export const initNewRelic = () => {
  if (isAgentAvailable()) {
    console.log('✅ New Relic browser agent already initialized via script');
    return true;
  } else {
    console.warn('❌ New Relic browser agent not found');
    return false;
  }
};

/**
 * Log custom events to New Relic
 * @param {string} eventName - Name of the event
 * @param {object} attributes - Additional attributes/data for the event
 */
export const logEvent = (eventName, attributes = {}) => {
  if (!isAgentAvailable()) {
    console.warn('New Relic agent not available, skipping event:', eventName);
    return false;
  }

  try {
    window.newrelic.addPageAction(eventName, attributes);
    console.log('📊 Event logged:', eventName, attributes);
    return true;
  } catch (error) {
    console.error('Failed to log event:', error);
    return false;
  }
};

/**
 * Log errors to New Relic
 * @param {Error} error - Error object
 * @param {object} attributes - Additional context about the error
 */
export const logError = (error, attributes = {}) => {
  if (!isAgentAvailable()) {
    console.warn('New Relic agent not available, skipping error logging');
    return false;
  }

  try {
    window.newrelic.noticeError(error, attributes);
    console.log('❌ Error logged:', error.message, attributes);
    return true;
  } catch (err) {
    console.error('Failed to log error:', err);
    return false;
  }
};

/**
 * Custom function to log API calls to New Relic
 * @param {string} endpoint - API endpoint
 * @param {string} method - HTTP method
 * @param {object} response - API response
 * @param {number} duration - Request duration in ms
 */
export const logApiCall = (endpoint, method, response, duration) => {
  return logEvent('ApiCall', {
    endpoint,
    method,
    statusCode: response?.status,
    duration,
    timestamp: new Date().toISOString()
  });
};

/**
 * Log user interactions with the dashboard
 * @param {string} action - User action (click, view, filter, etc.)
 * @param {string} component - Component interacted with
 * @param {object} details - Additional details about the interaction
 */
export const logUserInteraction = (action, component, details = {}) => {
  return logEvent('UserInteraction', {
    action,
    component,
    ...details,
    timestamp: new Date().toISOString()
  });
};

/**
 * Log dashboard metrics for custom visualization
 * @param {string} metricName - Name of the metric
 * @param {number|string} value - Value of the metric
 * @param {object} dimensions - Additional dimensions for the metric
 */
export const logDashboardMetric = (metricName, value, dimensions = {}) => {
  return logEvent('DashboardMetric', {
    metricName,
    value,
    ...dimensions,
    timestamp: new Date().toISOString()
  });
};