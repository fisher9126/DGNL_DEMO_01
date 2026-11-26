import { Link, NavLink } from 'react-router-dom';

export default function Header() {
  return (
    <header className="app-header">
      <div className="container header-inner">
        <Link to="/" className="brand">
          <span className="brand-badge">OM</span>
          <div>
            <div className="brand-title">OfficeMart Admin</div>
            <div className="brand-subtitle">Quản lý sản phẩm văn phòng phẩm</div>
          </div>
        </Link>

        <nav className="header-nav" aria-label="Điều hướng chính">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            Danh sách sản phẩm
          </NavLink>
          <NavLink
            to="/products/new"
            className={({ isActive }) => `nav-link nav-link-primary ${isActive ? 'active' : ''}`}
          >
            + Thêm sản phẩm
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
