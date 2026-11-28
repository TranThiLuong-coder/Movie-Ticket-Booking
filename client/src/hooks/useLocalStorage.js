import { useState, useEffect } from 'react';

// custom hook lưu và đồng bộ state với localStorage
export const useLocalStorage = (key, initialValue) => {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // bỏ qua nếu trình duyệt chặn lưu localStorage
    }
  }, [key, value]);

  return [value, setValue];
};
