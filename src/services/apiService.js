import { logApiCall } from './newRelicService';

/**
 * API Service for connecting with the Express backend
 * All API calls are automatically logged to New Relic
 */
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

/**
 * Make a fetch request with automatic New Relic logging
 * @param {string} endpoint - API endpoint to call
 * @param {Object} options - Fetch options
 * @returns {Promise} - Response from the API
 */
async function fetchWithLogging(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const startTime = performance.now();
  let status = 'unknown';
  let error = null;
  
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
    
    status = response.status;
    
    // Log the API call to New Relic
    const duration = performance.now() - startTime;
    logApiCall({
      url,
      method: options.method || 'GET',
      status,
      duration,
      success: response.ok,
    });
    
    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${response.statusText}`);
    }
    
    return await response.json();
  } catch (err) {
    error = err;
    
    // Log the error to New Relic
    const duration = performance.now() - startTime;
    logApiCall({
      url,
      method: options.method || 'GET',
      status,
      duration,
      success: false,
      error: err.message,
    });
    
    throw err;
  }
}

/**
 * Get metrics data from the backend
 * @param {string} timeRange - Time range for metrics
 * @returns {Promise} - Metrics data
 */
export async function getMetrics(timeRange = 'last_1_hour') {
  return fetchWithLogging(`/metrics?timeRange=${timeRange}`);
}

/**
 * Get detailed logs from the backend
 * @param {Object} filters - Filters to apply to logs
 * @returns {Promise} - Logs data
 */
export async function getLogs(filters = {}) {
  const queryParams = new URLSearchParams(filters).toString();
  return fetchWithLogging(`/logs?${queryParams}`);
}

/**
 * Get alerts from the backend
 * @param {string} severity - Alert severity filter
 * @returns {Promise} - Alerts data
 */
export async function getAlerts(severity = 'all') {
  return fetchWithLogging(`/alerts?severity=${severity}`);
}

/**
 * Send custom event to be logged in New Relic
 * @param {Object} eventData - Event data to log
 * @returns {Promise} - Response from the API
 */
export async function logCustomEvent(eventData) {
  return fetchWithLogging('/events', {
    method: 'POST',
    body: JSON.stringify(eventData),
  });
}

/**
 * Get dashboard configuration from the backend
 * @returns {Promise} - Dashboard configuration
 */
export async function getDashboardConfig() {
  return fetchWithLogging('/dashboard/config');
}

/**
 * Update user preferences for dashboard
 * @param {Object} preferences - User preferences
 * @returns {Promise} - Updated preferences
 */
export async function updateUserPreferences(preferences) {
  return fetchWithLogging('/user/preferences', {
    method: 'PUT',
    body: JSON.stringify(preferences),
  });
}

export default {
  getMetrics,
  getLogs,
  getAlerts,
  logCustomEvent,
  getDashboardConfig,
  updateUserPreferences,
};