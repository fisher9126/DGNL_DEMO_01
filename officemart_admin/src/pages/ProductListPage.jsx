import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductTable from '../components/ProductTable.jsx';
import { categoryNames } from '../data/sample.js';

const defaultCategories = Object.entries(categoryNames).map(([id, name]) => ({ id, name }));

export default function ProductListPage() {
  const location = useLocation();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(defaultCategories);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(location.state?.message || '');
  const [deleteError, setDeleteError] = useState('');
  const [confirmProduct, setConfirmProduct] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const loadProducts = useCallback(async (signal) => {
    setLoading(true);
    setError(null);
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        api.get('/products', { params: { limit: 50 }, signal }),
        api.get('/categories', { signal }).catch(() => null),
      ]);
      if (!signal?.aborted) {
        setProducts(productsRes.data.data || []);
        if (categoriesRes?.data?.length > 0) {
          setCategories(categoriesRes.data);
        }
      }
    } catch (err) {
      if (err.name === 'CanceledError' || err.code === 'ERR_CANCELED' || signal?.aborted) {
        return;
      }
      setError(err.response?.data?.message || err.message || 'Không thể tải danh sách sản phẩm');
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadProducts(controller.signal);
    return () => controller.abort();
  }, [loadProducts]);

  async function handleConfirmDelete() {
    if (!confirmProduct) return;
    const target = confirmProduct;
    setDeletingId(target.id);
    setDeleteError('');

    try {
      await api.delete(`/products/${target.id}`);
      setConfirmProduct(null);
      setNotice(`Đã xoá sản phẩm "${target.name}".`);
      loadProducts();
    } catch (err) {
      setDeleteError(err.response?.data?.message || err.message || 'Không thể xoá sản phẩm');
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="container page-content">
      <div className="page-header">
        <div>
          <h1>Danh sách sản phẩm</h1>
          <p className="page-subtitle">Quản lý danh mục, giá bán và tồn kho OfficeMart</p>
        </div>
        <Link to="/products/new" className="btn btn-primary">
          + Thêm sản phẩm
        </Link>
      </div>

      {notice && (
        <div className="alert alert-success" role="status">
          <span>{notice}</span>
          <button
            type="button"
            className="alert-close"
            aria-label="Đóng thông báo"
            onClick={() => setNotice('')}
          >
            &times;
          </button>
        </div>
      )}

      {deleteError && (
        <div className="alert alert-error" role="alert">
          <span>{deleteError}</span>
          <button
            type="button"
            className="alert-close"
            aria-label="Đóng thông báo"
            onClick={() => setDeleteError('')}
          >
            &times;
          </button>
        </div>
      )}

      {loading && (
        <div className="state-box" role="status">
          <div className="spinner" aria-hidden="true" />
          <p>Đang tải danh sách sản phẩm...</p>
        </div>
      )}

      {!loading && error && (
        <div className="state-box state-error" role="alert">
          <p>{error}</p>
          <button type="button" className="btn btn-primary" onClick={() => loadProducts()}>
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div className="state-box">
          <p>Chưa có sản phẩm nào trong hệ thống.</p>
          <Link to="/products/new" className="btn btn-primary">
            + Thêm sản phẩm đầu tiên
          </Link>
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <ProductTable
          products={products}
          categories={categories}
          onDelete={(product) => setConfirmProduct(product)}
          deletingId={deletingId}
        />
      )}

      {confirmProduct && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="delete-title">
          <div className="modal-card">
            <h2 id="delete-title">Xác nhận xoá sản phẩm</h2>
            <p>
              Bạn có chắc muốn xoá sản phẩm <strong>{confirmProduct.name}</strong> (
              <code>{confirmProduct.sku}</code>)? Thao tác này không thể hoàn tác.
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                disabled={deletingId !== null}
                onClick={() => setConfirmProduct(null)}
              >
                Huỷ
              </button>
              <button
                type="button"
                className="btn btn-danger"
                disabled={deletingId !== null}
                onClick={handleConfirmDelete}
              >
                {deletingId !== null ? 'Đang xoá...' : 'Xoá sản phẩm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
