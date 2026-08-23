import { useEffect, useState } from 'react';
import api from '../../api/axios';

export default function OwnerDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/owner/dashboard')
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load dashboard'));
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>{data?.store?.name || 'My store'}</h2>
          <div className="desc">{data?.store?.address}</div>
        </div>
      </div>

      {error && <div className="banner banner-error">{error}</div>}

      {data && (
        <>
          <div className="stat-grid">
            <div className="stat-card">
              <div className="label">Average rating</div>
              <div className="value accent">{data.averageRating ?? '—'}</div>
            </div>
            <div className="stat-card">
              <div className="label">Total ratings</div>
              <div className="value">{data.totalRatings}</div>
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Email</th>
                  <th>Rating</th>
                </tr>
              </thead>
              <tbody>
                {data.raters.length === 0 && (
                  <tr className="empty-row"><td colSpan={3}>No one has rated your store yet.</td></tr>
                )}
                {data.raters.map((r) => (
                  <tr key={r.userId}>
                    <td>{r.name}</td>
                    <td>{r.email}</td>
                    <td className="rating-pill">{r.rating}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
