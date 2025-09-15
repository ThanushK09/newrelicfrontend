import { useCallback } from 'react';
import { logUserInteraction, logError, logDashboardMetric } from '../services/newRelicService';

/**
 * Custom hook for tracking user interactions and events with New Relic
 * @returns {Object} Object containing tracking functions
 */
const useNewRelicTracking = () => {
  /**
   * Track user clicks on dashboard components
   * @param {string} componentName - Name of the component clicked
   * @param {Object} additionalData - Any additional data to log
   */
  const trackClick = useCallback((componentName, additionalData = {}) => {
    logUserInteraction('click', componentName, additionalData);
  }, []);

  /**
   * Track when a user views a specific section or component
   * @param {string} sectionName - Name of the section viewed
   * @param {Object} additionalData - Any additional data to log
   */
  const trackView = useCallback((sectionName, additionalData = {}) => {
    logUserInteraction('view', sectionName, additionalData);
  }, []);

  /**
   * Track when a user applies filters to dashboard data
   * @param {string} filterType - Type of filter applied
   * @param {Object} filterValues - Values of the applied filters
   */
  const trackFilter = useCallback((filterType, filterValues = {}) => {
    logUserInteraction('filter', filterType, { filterValues });
  }, []);

  /**
   * Track when a user changes time range for dashboard data
   * @param {string} timeRange - Selected time range
   * @param {Date} startTime - Start time of the range
   * @param {Date} endTime - End time of the range
   */
  const trackTimeRangeChange = useCallback((timeRange, startTime, endTime) => {
    logUserInteraction('timeRangeChange', 'dashboard', {
      timeRange,
      startTime: startTime?.toISOString(),
      endTime: endTime?.toISOString()
    });
  }, []);

  /**
   * Track errors that occur during user interactions
   * @param {Error} error - Error object
   * @param {string} context - Context where the error occurred
   */
  const trackError = useCallback((error, context) => {
    logError(error, { context });
  }, []);

  /**
   * Track custom dashboard metrics
   * @param {string} metricName - Name of the metric
   * @param {number|string} value - Value of the metric
   * @param {Object} dimensions - Additional dimensions for the metric
   */
  const trackMetric = useCallback((metricName, value, dimensions = {}) => {
    logDashboardMetric(metricName, value, dimensions);
  }, []);

  return {
    trackClick,
    trackView,
    trackFilter,
    trackTimeRangeChange,
    trackError,
    trackMetric
  };
};

export default useNewRelicTracking;