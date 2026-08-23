import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { validateName, validateEmail, validateAddress, validatePassword } from '../utils/validators';

export default function Signup() {
  const [form, setForm] = useState({ name: '', email: '', address: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function validateAll() {
    const next = {
      name: validateName(form.name),
      email: validateEmail(form.email),
      address: validateAddress(form.address),
      password: validatePassword(form.password),
    };
    setErrors(next);
    return Object.values(next).every((v) => !v);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError('');
    if (!validateAll()) return;

    setLoading(true);
    try {
      const res = await api.post('/auth/signup', form);
      login(res.data.token, res.data.user);
      navigate('/stores');
    } catch (err) {
      setServerError(err.response?.data?.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="brand-row">
          <span className="brand-mark">SR</span>
          <span className="brand">StoreRate</span>
        </div>
        <h1>Create your account</h1>
        <p className="subtitle">Sign up as a normal user to browse and rate stores.</p>

        {serverError && <div className="banner banner-error">{serverError}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label>Full name</label>
            <input value={form.name} onChange={(e) => update('name', e.target.value)} />
            {errors.name ? <div className="error">{errors.name}</div> : <div className="hint">20-60 characters</div>}
          </div>
          <div className="field">
            <label>Email address</label>
            <input type="email" value={form.email} onChange={(e) => update('email', e.target.value)} />
            {errors.email && <div className="error">{errors.email}</div>}
          </div>
          <div className="field">
            <label>Address</label>
            <textarea rows={2} value={form.address} onChange={(e) => update('address', e.target.value)} />
            {errors.address && <div className="error">{errors.address}</div>}
          </div>
          <div className="field">
            <label>Password</label>
            <input type="password" value={form.password} onChange={(e) => update('password', e.target.value)} />
            {errors.password ? (
              <div className="error">{errors.password}</div>
            ) : (
              <div className="hint">8-16 characters, one uppercase letter, one special character</div>
            )}
          </div>
          <button className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Creating account…' : 'Sign up'}
          </button>
        </form>

        <div className="auth-switch">
          Already have an account? <Link to="/login">Log in</Link>
        </div>
      </div>
    </div>
  );
}
