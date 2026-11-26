import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductForm from '../components/ProductForm.jsx';
import { categoryNames } from '../data/sample.js';

const defaultCategories = Object.entries(categoryNames).map(([id, name]) => ({ id, name }));

export default function ProductCreatePage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState(defaultCategories);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);

  useEffect(() => {
    let active = true;
    api
      .get('/categories')
      .then((res) => {
        if (active && Array.isArray(res.data) && res.data.length > 0) {
          setCategories(res.data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(payload) {
    setSubmitting(true);
    setServerError(null);
    try {
      await api.post('/products', payload);
      navigate('/', { state: { message: `Đã thêm sản phẩm "${payload.name}" thành công.` } });
    } catch (err) {
      const data = err.response?.data;
      setServerError({
        message: data?.message || err.message || 'Không thể tạo sản phẩm',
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
          <h1>Thêm sản phẩm mới</h1>
        </div>
      </div>

      <div className="card">
        <ProductForm
          categories={categories}
          onSubmit={handleSubmit}
          submitting={submitting}
          submitLabel="Thêm sản phẩm"
          serverError={serverError}
        />
      </div>
    </div>
  );
}
