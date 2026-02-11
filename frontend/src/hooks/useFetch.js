import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';

// hook fetch data từ API, tự handle loading/error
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

      // format: { code, message, result }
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

  // fetch khi mount nếu immediate = true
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
