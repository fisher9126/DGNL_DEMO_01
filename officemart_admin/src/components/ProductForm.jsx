import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { categoryNames } from '../data/sample.js';

const SKU_RE = /^[A-Z]{3}-\d{4}$/;

const defaultCategories = Object.entries(categoryNames).map(([id, name]) => ({ id, name }));

function validateForm(values) {
  const errors = {};
  const name = values.name.trim();
  if (name.length < 3 || name.length > 100) {
    errors.name = 'Tên sản phẩm phải từ 3 đến 100 ký tự';
  }

  const sku = values.sku.trim();
  if (!SKU_RE.test(sku)) {
    errors.sku = 'SKU phải có dạng 3 chữ hoa, dấu gạch ngang và 4 chữ số (ví dụ: KEY-0001)';
  }

  if (!values.category) {
    errors.category = 'Vui lòng chọn danh mục';
  }

  const price = Number(values.price);
  if (values.price === '' || !Number.isFinite(price) || price <= 0) {
    errors.price = 'Giá bán phải lớn hơn 0';
  }

  const stock = Number(values.stock);
  if (values.stock === '' || !Number.isInteger(stock) || stock < 0) {
    errors.stock = 'Tồn kho phải là số nguyên không âm';
  }

  if (!['active', 'inactive'].includes(values.status)) {
    errors.status = 'Trạng thái không hợp lệ';
  }

  return errors;
}

export default function ProductForm({
  initialValues = null,
  categories = [],
  onSubmit,
  submitting = false,
  submitLabel = 'Lưu sản phẩm',
  serverError = null,
}) {
  const categoryOptions = categories.length > 0 ? categories : defaultCategories;

  const [values, setValues] = useState({
    name: '',
    sku: '',
    category: categoryOptions[0]?.id || 'keyboard',
    price: '',
    stock: '0',
    status: 'active',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialValues) {
      setValues({
        name: initialValues.name ?? '',
        sku: initialValues.sku ?? '',
        category: initialValues.category ?? (categoryOptions[0]?.id || 'keyboard'),
        price: initialValues.price !== undefined ? String(initialValues.price) : '',
        stock: initialValues.stock !== undefined ? String(initialValues.stock) : '0',
        status: initialValues.status ?? 'active',
      });
    }
  }, [initialValues]);

  useEffect(() => {
    if (serverError?.field) {
      setErrors((prev) => ({ ...prev, [serverError.field]: serverError.message }));
    }
  }, [serverError]);

  function handleChange(e) {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    const validationErrors = validateForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSubmit({
      name: values.name.trim(),
      sku: values.sku.trim(),
      category: values.category,
      price: Number(values.price),
      stock: Number(values.stock),
      status: values.status,
    });
  }

  return (
    <form className="product-form" onSubmit={handleSubmit} noValidate>
      {serverError && !serverError.field && (
        <div className="alert alert-error" role="alert">
          {serverError.message}
        </div>
      )}

      <div className="form-grid">
        <div className="form-group form-group-full">
          <label htmlFor="name">
            Tên sản phẩm <span className="required">*</span>
          </label>
          <input
            id="name"
            name="name"
            type="text"
            value={values.name}
            onChange={handleChange}
            placeholder="Ví dụ: Bàn phím cơ K87"
            className={errors.name ? 'input-error' : ''}
            disabled={submitting}
          />
          {errors.name && <p className="field-error">{errors.name}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="sku">
            Mã SKU <span className="required">*</span>
          </label>
          <input
            id="sku"
            name="sku"
            type="text"
            value={values.sku}
            onChange={handleChange}
            placeholder="Ví dụ: KEY-0001"
            className={errors.sku ? 'input-error' : ''}
            disabled={submitting}
          />
          {errors.sku && <p className="field-error">{errors.sku}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="category">
            Danh mục <span className="required">*</span>
          </label>
          <select
            id="category"
            name="category"
            value={values.category}
            onChange={handleChange}
            className={errors.category ? 'input-error' : ''}
            disabled={submitting}
          >
            {categoryOptions.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          {errors.category && <p className="field-error">{errors.category}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="price">
            Giá bán (VNĐ) <span className="required">*</span>
          </label>
          <input
            id="price"
            name="price"
            type="number"
            min="1"
            step="1000"
            value={values.price}
            onChange={handleChange}
            placeholder="Ví dụ: 1290000"
            className={errors.price ? 'input-error' : ''}
            disabled={submitting}
          />
          {errors.price && <p className="field-error">{errors.price}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="stock">
            Tồn kho <span className="required">*</span>
          </label>
          <input
            id="stock"
            name="stock"
            type="number"
            min="0"
            step="1"
            value={values.stock}
            onChange={handleChange}
            placeholder="Ví dụ: 25"
            className={errors.stock ? 'input-error' : ''}
            disabled={submitting}
          />
          {errors.stock && <p className="field-error">{errors.stock}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="status">Trạng thái</label>
          <select
            id="status"
            name="status"
            value={values.status}
            onChange={handleChange}
            className={errors.status ? 'input-error' : ''}
            disabled={submitting}
          >
            <option value="active">Đang bán</option>
            <option value="inactive">Ngừng bán</option>
          </select>
          {errors.status && <p className="field-error">{errors.status}</p>}
        </div>
      </div>

      <div className="form-actions">
        <Link to="/" className="btn btn-secondary">
          Huỷ
        </Link>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Đang lưu...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
