import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import SortableTh from '../../components/SortableTh';
import { validateName, validateEmail, validateAddress, validatePassword } from '../../utils/validators';

const BADGE = { ADMIN: 'badge-admin', NORMAL_USER: 'badge-normal', STORE_OWNER: 'badge-owner' };
const ROLE_LABEL = { ADMIN: 'Admin', NORMAL_USER: 'Normal user', STORE_OWNER: 'Store owner' };

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [sortBy, setSortBy] = useState('name');
  const [order, setOrder] = useState('ASC');
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({ name: '', email: '', address: '', password: '', role: 'NORMAL_USER' });
  const [formErrors, setFormErrors] = useState({});
  const [formStatus, setFormStatus] = useState({ error: '', success: '' });
  const [saving, setSaving] = useState(false);

  async function load() {
    try {
      const params = { ...filters, sortBy, order };
      Object.keys(params).forEach((k) => !params[k] && delete params[k]);
      const res = await api.get('/admin/users', { params });
      setUsers(res.data.users);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load users');
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sortBy, order]);

  function handleSort(field) {
    if (sortBy === field) setOrder(order === 'ASC' ? 'DESC' : 'ASC');
    else {
      setSortBy(field);
      setOrder('ASC');
    }
  }

  function updateForm(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function validateForm() {
    const next = {
      name: validateName(form.name),
      email: validateEmail(form.email),
      address: validateAddress(form.address),
      password: validatePassword(form.password),
    };
    setFormErrors(next);
    return Object.values(next).every((v) => !v);
  }

  async function handleCreate(e) {
    e.preventDefault();
    setFormStatus({ error: '', success: '' });
    if (!validateForm()) return;

    setSaving(true);
    try {
      await api.post('/admin/users', form);
      setFormStatus({ error: '', success: 'User created successfully.' });
      setForm({ name: '', email: '', address: '', password: '', role: 'NORMAL_USER' });
      load();
    } catch (err) {
      setFormStatus({ error: err.response?.data?.message || 'Failed to create user', success: '' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Users</h2>
          <div className="desc">Normal users, store owners, and administrators.</div>
        </div>
        <button className="btn btn-accent" onClick={() => setShowForm((s) => !s)}>
          {showForm ? 'Close' : '+ Add user'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 24, maxWidth: 520 }}>
          {formStatus.error && <div className="banner banner-error">{formStatus.error}</div>}
          {formStatus.success && <div className="banner banner-success">{formStatus.success}</div>}
          <form onSubmit={handleCreate} noValidate>
            <div className="field">
              <label>Full name</label>
              <input value={form.name} onChange={(e) => updateForm('name', e.target.value)} />
              {formErrors.name ? <div className="error">{formErrors.name}</div> : <div className="hint">20-60 characters</div>}
            </div>
            <div className="field">
              <label>Email address</label>
              <input type="email" value={form.email} onChange={(e) => updateForm('email', e.target.value)} />
              {formErrors.email && <div className="error">{formErrors.email}</div>}
            </div>
            <div className="field">
              <label>Address</label>
              <textarea rows={2} value={form.address} onChange={(e) => updateForm('address', e.target.value)} />
              {formErrors.address && <div className="error">{formErrors.address}</div>}
            </div>
            <div className="field">
              <label>Password</label>
              <input type="password" value={form.password} onChange={(e) => updateForm('password', e.target.value)} />
              {formErrors.password ? (
                <div className="error">{formErrors.password}</div>
              ) : (
                <div className="hint">8-16 characters, one uppercase letter, one special character</div>
              )}
            </div>
            <div className="field">
              <label>Role</label>
              <select value={form.role} onChange={(e) => updateForm('role', e.target.value)}>
                <option value="NORMAL_USER">Normal user</option>
                <option value="ADMIN">Admin</option>
                <option value="STORE_OWNER">Store owner</option>
              </select>
            </div>
            <button className="btn btn-primary" disabled={saving}>
              {saving ? 'Creating…' : 'Create user'}
            </button>
          </form>
        </div>
      )}

      <div className="filter-bar">
        <input
          placeholder="Filter by name"
          value={filters.name}
          onChange={(e) => setFilters((f) => ({ ...f, name: e.target.value }))}
          onKeyDown={(e) => e.key === 'Enter' && load()}
        />
        <input
          placeholder="Filter by email"
          value={filters.email}
          onChange={(e) => setFilters((f) => ({ ...f, email: e.target.value }))}
          onKeyDown={(e) => e.key === 'Enter' && load()}
        />
        <input
          placeholder="Filter by address"
          value={filters.address}
          onChange={(e) => setFilters((f) => ({ ...f, address: e.target.value }))}
          onKeyDown={(e) => e.key === 'Enter' && load()}
        />
        <select value={filters.role} onChange={(e) => setFilters((f) => ({ ...f, role: e.target.value }))}>
          <option value="">All roles</option>
          <option value="NORMAL_USER">Normal user</option>
          <option value="ADMIN">Admin</option>
          <option value="STORE_OWNER">Store owner</option>
        </select>
        <button className="btn btn-outline btn-sm" onClick={load}>Apply filters</button>
      </div>

      {error && <div className="banner banner-error">{error}</div>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <SortableTh field="name" label="Name" sortBy={sortBy} order={order} onSort={handleSort} />
              <SortableTh field="email" label="Email" sortBy={sortBy} order={order} onSort={handleSort} />
              <SortableTh field="address" label="Address" sortBy={sortBy} order={order} onSort={handleSort} />
              <SortableTh field="role" label="Role" sortBy={sortBy} order={order} onSort={handleSort} />
              <th>Rating</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 && (
              <tr className="empty-row"><td colSpan={6}>No users match these filters.</td></tr>
            )}
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td style={{ maxWidth: 240 }}>{u.address}</td>
                <td><span className={`badge ${BADGE[u.role]}`}>{ROLE_LABEL[u.role]}</span></td>
                <td>{u.role === 'STORE_OWNER' ? (u.rating ?? '—') : '—'}</td>
                <td><Link className="link-btn" to={`/admin/users/${u.id}`}>View</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
