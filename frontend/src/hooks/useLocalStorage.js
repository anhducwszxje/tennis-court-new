import { useState, useEffect } from 'react';

/**
 * Custom Hook để quản lý localStorage với React state.
 * Tự động sync giữa state và localStorage.
 *
 * @param {string} key - Key trong localStorage
 * @param {any} initialValue - Giá trị mặc định nếu chưa có trong localStorage
 * @returns {[any, function]} [storedValue, setValue]
 */
const useLocalStorage = (key, initialValue) => {
  // State để lưu giá trị
  const [storedValue, setStoredValue] = useState(() => {
    try {
      // Lấy từ localStorage
      const item = window.localStorage.getItem(key);
      // Parse stored json hoặc return initialValue
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  // Hàm setValue - cập nhật cả state và localStorage
  const setValue = (value) => {
    try {
      // Cho phép value là function (giống setState)
      const valueToStore = value instanceof Function ? value(storedValue) : value;

      // Lưu vào state
      setStoredValue(valueToStore);

      // Lưu vào localStorage
      if (valueToStore === undefined || valueToStore === null) {
        window.localStorage.removeItem(key);
      } else {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  };

  // Sync với các tab khác
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === key && e.newValue !== null) {
        try {
          setStoredValue(JSON.parse(e.newValue));
        } catch (error) {
          console.error('Error parsing storage event:', error);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [key]);

  return [storedValue, setValue];
};

export default useLocalStorage;

