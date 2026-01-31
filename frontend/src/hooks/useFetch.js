import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';

/**
 * Custom Hook để fetch data từ API.
 * Tự động xử lý loading, error states.
 *
 *
 * @param {string} url - API endpoint
 * @param {object} params - Query parameters
 * @param {boolean} immediate - Fetch ngay khi mount (default: true)
 * @returns {object} { data, loading, error, refetch }
 */
const useFetch = (url, params = {}, immediate = true) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async (overrideParams = {}) => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.get(url, {
        params: { ...params, ...overrideParams }
      });

      // ApiResponse format: { code, message, result }
      if (response.code === 0) {
        setData(response.result);
      } else {
        setError(response.message || 'Có lỗi xảy ra');
      }

      return response;
    } catch (err) {
      const errorMessage = err.message || 'Không thể tải dữ liệu';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [url, JSON.stringify(params)]);

  // Fetch data on mount if immediate is true
  useEffect(() => {
    if (immediate && url) {
      fetchData();
    }
  }, [immediate, url]);

  return {
    data,
    loading,
    error,
    refetch: fetchData,
    setData,
  };
};

export default useFetch;
