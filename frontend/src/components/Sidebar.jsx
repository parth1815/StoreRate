import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LINKS = {
  ADMIN: [
    { to: '/admin/dashboard', label: 'Dashboard' },
    { to: '/admin/users', label: 'Users' },
    { to: '/admin/stores', label: 'Stores' },
    { to: '/account/password', label: 'Change password' },
  ],
  NORMAL_USER: [
    { to: '/stores', label: 'Browse stores' },
    { to: '/account/password', label: 'Change password' },
  ],
  STORE_OWNER: [
    { to: '/owner/dashboard', label: 'My store' },
    { to: '/account/password', label: 'Change password' },
  ],
};

const ROLE_LABEL = {
  ADMIN: 'System administrator',
  NORMAL_USER: 'Normal user',
  STORE_OWNER: 'Store owner',
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  if (!user) return null;
  const links = LINKS[user.role] || [];

  return (
    <aside className="sidebar">
      <div className="brand-row">
        <span className="brand-mark">SR</span>
        <span className="brand">StoreRate</span>
      </div>
      <div className="role-tag">{ROLE_LABEL[user.role]}</div>
      {links.map((l) => (
        <NavLink
          key={l.to}
          to={l.to}
          className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
        >
          {l.label}
        </NavLink>
      ))}
      <div className="sidebar-footer">
        <button className="logout-btn" onClick={logout}>
          Log out ({user.name.split(' ')[0]})
        </button>
      </div>
    </aside>
  );
}
