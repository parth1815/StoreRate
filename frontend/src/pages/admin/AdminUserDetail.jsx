import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';

const BADGE = { ADMIN: 'badge-admin', NORMAL_USER: 'badge-normal', STORE_OWNER: 'badge-owner' };
const ROLE_LABEL = { ADMIN: 'Admin', NORMAL_USER: 'Normal user', STORE_OWNER: 'Store owner' };

export default function AdminUserDetail() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/admin/users/${id}`)
      .then((res) => setUser(res.data.user))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load user'));
  }, [id]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>User detail</h2>
          <Link className="link-btn" to="/admin/users">← Back to users</Link>
        </div>
      </div>

      {error && <div className="banner banner-error">{error}</div>}

      {user && (
        <div className="card" style={{ maxWidth: 520 }}>
          <div className="field"><label>Name</label><div>{user.name}</div></div>
          <div className="field"><label>Email</label><div>{user.email}</div></div>
          <div className="field"><label>Address</label><div>{user.address}</div></div>
          <div className="field">
            <label>Role</label>
            <div><span className={`badge ${BADGE[user.role]}`}>{ROLE_LABEL[user.role]}</span></div>
          </div>
          {user.role === 'STORE_OWNER' && (
            <div className="field">
              <label>Store rating</label>
              <div className="rating-pill">{user.rating ?? 'No ratings yet'}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
