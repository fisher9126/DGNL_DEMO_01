import { Link } from 'react-router-dom';
import { formatCurrency, formatDate, getCategoryName } from '../utils/format.js';

export default function ProductTable({ products = [], categories = [], onDelete, deletingId = null }) {
  return (
    <div className="table-wrapper">
      <table className="product-table">
        <thead>
          <tr>
            <th>Sản phẩm</th>
            <th>SKU</th>
            <th>Danh mục</th>
            <th className="text-right">Giá bán</th>
            <th className="text-right">Tồn kho</th>
            <th>Trạng thái</th>
            <th>Ngày tạo</th>
            <th className="text-right">Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => {
            const isActive = product.status === 'active';
            const isOutOfStock = Number(product.stock) === 0;
            const isDeleting = deletingId === product.id;

            return (
              <tr key={product.id} data-testid="product-row">
                <td data-label="Sản phẩm">
                  <div className="product-name">{product.name}</div>
                </td>
                <td data-label="SKU">
                  <code className="sku-code">{product.sku}</code>
                </td>
                <td data-label="Danh mục">{getCategoryName(product.category, categories)}</td>
                <td data-label="Giá bán" className="text-right price-cell">
                  {formatCurrency(product.price)}
                </td>
                <td data-label="Tồn kho" className="text-right">
                  <span className={`stock-badge ${isOutOfStock ? 'stock-empty' : ''}`}>
                    {isOutOfStock ? 'Hết hàng (0)' : product.stock}
                  </span>
                </td>
                <td data-label="Trạng thái">
                  <span
                    data-testid="product-status"
                    className={`status-badge ${isActive ? 'status-active' : 'status-inactive'}`}
                  >
                    {isActive ? 'Đang bán' : 'Ngừng bán'}
                  </span>
                </td>
                <td data-label="Ngày tạo" className="date-cell">
                  {formatDate(product.createdAt)}
                </td>
                <td data-label="Thao tác" className="text-right actions-cell">
                  <div className="action-buttons">
                    <Link to={`/products/${product.id}/edit`} className="btn btn-sm btn-secondary">
                      Sửa
                    </Link>
                    {onDelete && (
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        disabled={isDeleting}
                        onClick={() => onDelete(product)}
                      >
                        {isDeleting ? 'Đang xoá...' : 'Xoá'}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
