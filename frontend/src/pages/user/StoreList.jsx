import { useEffect, useState } from 'react';
import api from '../../api/axios';
import StarRating from '../../components/StarRating';

export default function StoreList() {
  const [stores, setStores] = useState([]);
  const [filters, setFilters] = useState({ name: '', address: '' });
  const [error, setError] = useState('');
  const [savingId, setSavingId] = useState(null);

  async function load() {
    try {
      const params = { ...filters };
      Object.keys(params).forEach((k) => !params[k] && delete params[k]);
      const res = await api.get('/stores', { params });
      setStores(res.data.stores);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load stores');
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function rate(storeId, value) {
    setSavingId(storeId);
    try {
      await api.post(`/stores/${storeId}/ratings`, { value });
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit rating');
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Browse stores</h2>
          <div className="desc">Search stores and submit or update your rating.</div>
        </div>
      </div>

      <div className="filter-bar">
        <input
          placeholder="Search by name"
          value={filters.name}
          onChange={(e) => setFilters((f) => ({ ...f, name: e.target.value }))}
          onKeyDown={(e) => e.key === 'Enter' && load()}
        />
        <input
          placeholder="Search by address"
          value={filters.address}
          onChange={(e) => setFilters((f) => ({ ...f, address: e.target.value }))}
          onKeyDown={(e) => e.key === 'Enter' && load()}
        />
        <button className="btn btn-outline btn-sm" onClick={load}>Search</button>
      </div>

      {error && <div className="banner banner-error">{error}</div>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Store</th>
              <th>Address</th>
              <th>Overall rating</th>
              <th>Your rating</th>
            </tr>
          </thead>
          <tbody>
            {stores.length === 0 && (
              <tr className="empty-row"><td colSpan={4}>No stores match your search.</td></tr>
            )}
            {stores.map((s) => (
              <tr key={s.id}>
                <td>{s.name}</td>
                <td style={{ maxWidth: 260 }}>{s.address}</td>
                <td>
                  <div className="store-card-rating">
                    <span className="rating-pill">{s.overallRating ?? '—'}</span>
                    <span className="muted">{s.ratingCount} rating{s.ratingCount === 1 ? '' : 's'}</span>
                  </div>
                </td>
                <td>
                  <StarRating
                    value={s.userRating || 0}
                    onChange={(v) => rate(s.id, v)}
                    readOnly={savingId === s.id}
                  />
                  {s.userRating ? <div className="muted">Tap a star to change it</div> : <div className="muted">Not rated yet</div>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
