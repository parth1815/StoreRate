import { useEffect, useState } from 'react';
import api from '../../api/axios';
import SortableTh from '../../components/SortableTh';
import { validateName, validateEmail, validateAddress } from '../../utils/validators';

export default function AdminStores() {
  const [stores, setStores] = useState([]);
  const [owners, setOwners] = useState([]);
  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const [sortBy, setSortBy] = useState('name');
  const [order, setOrder] = useState('ASC');
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({ name: '', email: '', address: '', ownerId: '' });
  const [formErrors, setFormErrors] = useState({});
  const [formStatus, setFormStatus] = useState({ error: '', success: '' });
  const [saving, setSaving] = useState(false);

  async function load() {
    try {
      const params = { ...filters, sortBy, order };
      Object.keys(params).forEach((k) => !params[k] && delete params[k]);
      const res = await api.get('/admin/stores', { params });
      setStores(res.data.stores);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load stores');
    }
  }

  useEffect(() => {
    load();
    api.get('/admin/store-owners').then((res) => setOwners(res.data.owners)).catch(() => {});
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
      await api.post('/admin/stores', { ...form, ownerId: form.ownerId || null });
      setFormStatus({ error: '', success: 'Store created successfully.' });
      setForm({ name: '', email: '', address: '', ownerId: '' });
      load();
    } catch (err) {
      setFormStatus({ error: err.response?.data?.message || 'Failed to create store', success: '' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Stores</h2>
          <div className="desc">Every store registered on the platform.</div>
        </div>
        <button className="btn btn-accent" onClick={() => setShowForm((s) => !s)}>
          {showForm ? 'Close' : '+ Add store'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 24, maxWidth: 520 }}>
          {formStatus.error && <div className="banner banner-error">{formStatus.error}</div>}
          {formStatus.success && <div className="banner banner-success">{formStatus.success}</div>}
          <form onSubmit={handleCreate} noValidate>
            <div className="field">
              <label>Store name</label>
              <input value={form.name} onChange={(e) => updateForm('name', e.target.value)} />
              {formErrors.name ? <div className="error">{formErrors.name}</div> : <div className="hint">20-60 characters</div>}
            </div>
            <div className="field">
              <label>Store email</label>
              <input type="email" value={form.email} onChange={(e) => updateForm('email', e.target.value)} />
              {formErrors.email && <div className="error">{formErrors.email}</div>}
            </div>
            <div className="field">
              <label>Address</label>
              <textarea rows={2} value={form.address} onChange={(e) => updateForm('address', e.target.value)} />
              {formErrors.address && <div className="error">{formErrors.address}</div>}
            </div>
            <div className="field">
              <label>Store owner (optional)</label>
              <select value={form.ownerId} onChange={(e) => updateForm('ownerId', e.target.value)}>
                <option value="">Unassigned</option>
                {owners.map((o) => (
                  <option key={o.id} value={o.id}>{o.name} — {o.email}</option>
                ))}
              </select>
              <div className="hint">Only users with the Store owner role appear here. Create one from the Users page first.</div>
            </div>
            <button className="btn btn-primary" disabled={saving}>
              {saving ? 'Creating…' : 'Create store'}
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
              <th>Rating</th>
            </tr>
          </thead>
          <tbody>
            {stores.length === 0 && (
              <tr className="empty-row"><td colSpan={4}>No stores match these filters.</td></tr>
            )}
            {stores.map((s) => (
              <tr key={s.id}>
                <td>{s.name}</td>
                <td>{s.email}</td>
                <td style={{ maxWidth: 260 }}>{s.address}</td>
                <td>{s.rating !== null ? `${s.rating} (${s.ratingCount})` : 'No ratings yet'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
