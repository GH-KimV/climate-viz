/**
 * API service module for making requests to the backend
 */

const API_BASE_URL = 'http://localhost:5001/api/v1';

/**
 * Helper function to build query string from filters
 * @param {Object} filters - Filter parameters
 * @returns {string} - Query string
 */
const buildQueryString = (filters) => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== '') {
      // Convert camelCase to snake_case for API
      const apiKey = key.replace(/([A-Z])/g, '_$1').toLowerCase();

      // Handle special cases for boolean values
      if (typeof value === 'boolean') {
        params.append(apiKey, value.toString());
      } else {
        params.append(apiKey, value.toString());
      }
    }
  });

  return params.toString();
};

/**
 * Fetch climate data with optional filters
 * @param {Object} filters - Filter parameters
 * @returns {Promise} - API response
 */
export const getClimateData = async (filters = {}) => {
  try {
    const queryString = buildQueryString(filters);
    const url = `${API_BASE_URL}/climate${
      queryString ? `?${queryString}` : ''
    }`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

/**
 * Fetch all available locations
 * @returns {Promise} - API response
 */
export const getLocations = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/locations`);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

/**
 * Fetch all available metrics
 * @returns {Promise} - API response
 */
export const getMetrics = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/metrics`);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

/**
 * Fetch climate summary statistics with optional filters
 * @param {Object} filters - Filter parameters
 * @returns {Promise} - API response
 */
export const getClimateSummary = async (filters = {}) => {
  try {
    const queryString = buildQueryString(filters);
    const url = `${API_BASE_URL}/summary${
      queryString ? `?${queryString}` : ''
    }`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

/**
 * Fetch trend analysis with optional filters
 * @param {Object} filters - Filter parameters
 * @returns {Promise} - API response
 */
export const getTrendAnalysis = async (filters = {}) => {
  try {
    const queryString = buildQueryString(filters);
    const url = `${API_BASE_URL}/trends${queryString ? `?${queryString}` : ''}`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

/**
 * Fetch metric statistics for dynamic preset generation
 * @returns {Promise} - API response
 */
export const getMetricStats = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/metric-stats`);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};
