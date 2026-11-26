import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductForm from '../components/ProductForm.jsx';
import { categoryNames } from '../data/sample.js';

const defaultCategories = Object.entries(categoryNames).map(([id, name]) => ({ id, name }));

export default function ProductEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [categories, setCategories] = useState(defaultCategories);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setLoadError(null);
      try {
        const [productRes, categoriesRes] = await Promise.all([
          api.get(`/products/${id}`, { signal: controller.signal }),
          api.get('/categories', { signal: controller.signal }).catch(() => null),
        ]);
        if (!controller.signal.aborted) {
          setProduct(productRes.data);
          if (categoriesRes?.data?.length > 0) {
            setCategories(categoriesRes.data);
          }
        }
      } catch (err) {
        if (err.name === 'CanceledError' || err.code === 'ERR_CANCELED' || controller.signal.aborted) {
          return;
        }
        setLoadError(err.response?.data?.message || err.message || 'Không thể tải thông tin sản phẩm');
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();
    return () => controller.abort();
  }, [id]);

  async function handleSubmit(payload) {
    setSubmitting(true);
    setServerError(null);
    try {
      await api.put(`/products/${id}`, payload);
      navigate('/', { state: { message: `Đã cập nhật sản phẩm "${payload.name}" thành công.` } });
    } catch (err) {
      const data = err.response?.data;
      setServerError({
        message: data?.message || err.message || 'Không thể cập nhật sản phẩm',
        field: data?.field || null,
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container page-content">
      <div className="page-header">
        <div>
          <Link to="/" className="back-link">
            &larr; Quay lại danh sách
          </Link>
          <h1>Chỉnh sửa sản phẩm</h1>
        </div>
      </div>

      {loading && (
        <div className="state-box" role="status">
          <div className="spinner" aria-hidden="true" />
          <p>Đang tải thông tin sản phẩm...</p>
        </div>
      )}

      {!loading && loadError && (
        <div className="state-box state-error" role="alert">
          <p>{loadError}</p>
          <Link to="/" className="btn btn-secondary">
            Quay lại danh sách
          </Link>
        </div>
      )}

      {!loading && !loadError && product && (
        <div className="card">
          <ProductForm
            initialValues={product}
            categories={categories}
            onSubmit={handleSubmit}
            submitting={submitting}
            submitLabel="Cập nhật sản phẩm"
            serverError={serverError}
          />
        </div>
      )}
    </div>
  );
}
