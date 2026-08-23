import { useEffect, useState } from 'react';
import api from '../../api/axios';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then((res) => setStats(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load dashboard'));
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Dashboard</h2>
          <div className="desc">A snapshot of the whole platform.</div>
        </div>
      </div>

      {error && <div className="banner banner-error">{error}</div>}

      {stats && (
        <div className="stat-grid">
          <div className="stat-card">
            <div className="label">Total users</div>
            <div className="value">{stats.totalUsers}</div>
          </div>
          <div className="stat-card">
            <div className="label">Total stores</div>
            <div className="value">{stats.totalStores}</div>
          </div>
          <div className="stat-card">
            <div className="label">Ratings submitted</div>
            <div className="value accent">{stats.totalRatings}</div>
          </div>
        </div>
      )}
    </div>
  );
}
