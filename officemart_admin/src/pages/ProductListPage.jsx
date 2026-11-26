import { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import Pagination from '../components/Pagination.jsx';
import ProductTable from '../components/ProductTable.jsx';
import { categoryNames } from '../data/sample.js';
import useDebounce from '../hooks/useDebounce.js';
import useProductSearch from '../hooks/useProductSearch.js';

const PAGE_LIMIT = 10;
const defaultCategories = Object.entries(categoryNames).map(([id, name]) => ({ id, name }));

function parsePage(rawPage) {
  const num = Number(rawPage);
  return Number.isInteger(num) && num >= 1 ? num : 1;
}

export default function ProductListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();

  const urlQ = searchParams.get('q') || '';
  const urlCategory = searchParams.get('category') || '';
  const urlStatus = searchParams.get('status') || '';
  const urlPage = parsePage(searchParams.get('page'));

  const [searchInput, setSearchInput] = useState(urlQ);
  const debouncedSearch = useDebounce(searchInput, 350);

  const [categories, setCategories] = useState(defaultCategories);
  const [notice, setNotice] = useState(location.state?.message || '');
  const [deleteError, setDeleteError] = useState('');
  const [confirmProduct, setConfirmProduct] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const { data: products, total, loading, error, reload } = useProductSearch({
    q: urlQ,
    category: urlCategory,
    status: urlStatus,
    page: urlPage,
    limit: PAGE_LIMIT,
  });

  useEffect(() => {
    let active = true;
    api
      .get('/categories')
      .then((res) => {
        if (active && Array.isArray(res.data) && res.data.length > 0) {
          setCategories(res.data);
        }
      })
      .catch(() => {
        // Giữ danh mục mặc định nếu API danh mục lỗi
      });
    return () => {
      active = false;
    };
  }, []);

  // Đồng bộ ô tìm kiếm khi người dùng dùng Back/Forward hoặc xoá bộ lọc
  useEffect(() => {
    setSearchInput(urlQ);
  }, [urlQ]);

  // Cập nhật URL khi giá trị tìm kiếm sau debounce thay đổi
  useEffect(() => {
    const trimmed = debouncedSearch.trim();
    if (trimmed === urlQ.trim()) return;

    const next = new URLSearchParams(searchParams);
    if (trimmed) {
      next.set('q', trimmed);
    } else {
      next.delete('q');
    }
    next.delete('page');
    setSearchParams(next, { replace: true });
  }, [debouncedSearch, urlQ, searchParams, setSearchParams]);

  // Nếu page trên URL vượt quá tổng số trang, đưa về trang cuối hợp lệ
  useEffect(() => {
    if (loading || error || total === 0) return;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));
    if (urlPage > totalPages) {
      const next = new URLSearchParams(searchParams);
      if (totalPages === 1) {
        next.delete('page');
      } else {
        next.set('page', String(totalPages));
      }
      setSearchParams(next, { replace: true });
    }
  }, [loading, error, total, urlPage, searchParams, setSearchParams]);

  function updateFilter(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    next.delete('page');
    setSearchParams(next);
  }

  function handlePageChange(newPage) {
    const next = new URLSearchParams(searchParams);
    if (newPage <= 1) {
      next.delete('page');
    } else {
      next.set('page', String(newPage));
    }
    setSearchParams(next);
  }

  function handleResetFilters() {
    setSearchInput('');
    setSearchParams({});
  }

  async function handleConfirmDelete() {
    if (!confirmProduct) return;
    const target = confirmProduct;
    setDeletingId(target.id);
    setDeleteError('');

    try {
      await api.delete(`/products/${target.id}`);
      setConfirmProduct(null);
      setNotice(`Đã xoá sản phẩm "${target.name}".`);
      reload();
    } catch (err) {
      setDeleteError(err.response?.data?.message || err.message || 'Không thể xoá sản phẩm');
    } finally {
      setDeletingId(null);
    }
  }

  const hasFilters = Boolean(urlQ || urlCategory || urlStatus);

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

      <section className="filter-bar" aria-label="Tìm kiếm và lọc sản phẩm">
        <div className="filter-search">
          <label htmlFor="search-q" className="sr-only">
            Tìm theo tên hoặc SKU
          </label>
          <input
            id="search-q"
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Tìm theo tên hoặc SKU (ví dụ: bàn phím, KEY-0001)..."
          />
        </div>

        <div className="filter-selects">
          <select
            aria-label="Lọc theo danh mục"
            value={urlCategory}
            onChange={(e) => updateFilter('category', e.target.value)}
          >
            <option value="">Tất cả danh mục</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Lọc theo trạng thái"
            value={urlStatus}
            onChange={(e) => updateFilter('status', e.target.value)}
          >
            <option value="">Tất cả trạng thái</option>
            <option value="active">Đang bán</option>
            <option value="inactive">Ngừng bán</option>
          </select>

          {hasFilters && (
            <button type="button" className="btn btn-secondary" onClick={handleResetFilters}>
              Xoá bộ lọc
            </button>
          )}
        </div>
      </section>

      {loading && (
        <div className="state-box" role="status">
          <div className="spinner" aria-hidden="true" />
          <p>Đang tải danh sách sản phẩm...</p>
        </div>
      )}

      {!loading && error && (
        <div className="state-box state-error" role="alert">
          <p>{error}</p>
          <button type="button" className="btn btn-primary" onClick={reload}>
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div className="state-box">
          <p>
            {hasFilters
              ? 'Không tìm thấy sản phẩm nào phù hợp với bộ lọc.'
              : 'Chưa có sản phẩm nào trong hệ thống.'}
          </p>
          {hasFilters ? (
            <button type="button" className="btn btn-secondary" onClick={handleResetFilters}>
              Xoá bộ lọc
            </button>
          ) : (
            <Link to="/products/new" className="btn btn-primary">
              + Thêm sản phẩm đầu tiên
            </Link>
          )}
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <>
          <ProductTable
            products={products}
            categories={categories}
            onDelete={(product) => setConfirmProduct(product)}
            deletingId={deletingId}
          />
          <Pagination
            page={urlPage}
            limit={PAGE_LIMIT}
            total={total}
            onPageChange={handlePageChange}
          />
        </>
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
