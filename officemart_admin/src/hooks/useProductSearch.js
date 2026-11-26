import { useCallback, useEffect, useState } from 'react';
import api from '../api/axiosClient.js';

/**
 * Custom hook tải danh sách sản phẩm có hỗ trợ huỷ request cũ bằng AbortController
 * để tránh race condition khi phản hồi API đến không theo thứ tự.
 */
export default function useProductSearch({ q = '', category = '', status = '', page = 1, limit = 10 }) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  const reload = useCallback(() => {
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);

      const cleanQ = typeof q === 'string' ? q.trim() : '';
      const safePage = Number.isInteger(Number(page)) && Number(page) >= 1 ? Number(page) : 1;
      const queryParams = { page: safePage, limit };
      if (cleanQ) queryParams.q = cleanQ;
      if (category) queryParams.category = category;
      if (status) queryParams.status = status;

      try {
        const res = await api.get('/products', {
          params: queryParams,
          signal: controller.signal,
        });
        if (!controller.signal.aborted) {
          setData(res.data.data || []);
          setTotal(res.data.total ?? 0);
        }
      } catch (err) {
        if (err.name === 'CanceledError' || err.code === 'ERR_CANCELED' || controller.signal.aborted) {
          return;
        }
        setError(err.response?.data?.message || err.message || 'Không thể tải danh sách sản phẩm');
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      controller.abort();
    };
  }, [q, category, status, page, limit, reloadTick]);

  return { data, total, loading, error, reload };
}
