import React, { useState } from 'react';
import { useRouter } from 'next/router';

const AdminLogin = () => {
  const router = useRouter();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const res = await fetch('/api/admin-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });

    if (res.ok) {
      router.push('/admin');
    } else {
      setError('❌ Wrong username or password. Try again.');
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #f9f9f9 0%, #f0f0f0 100%)',
      fontFamily: 'sans-serif'
    }}>
      <div style={{
        background: 'white',
        padding: '50px 40px',
        borderRadius: '16px',
        boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
        width: '100%',
        maxWidth: '400px'
      }}>
        {/* Logo / Brand */}
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <div style={{ fontSize: '40px', marginBottom: '8px' }}>👶</div>
          <h1 style={{ margin: 0, fontSize: '24px', fontWeight: '800', color: '#f02d34' }}>Baby Care.pk</h1>
          <p style={{ margin: '6px 0 0', color: '#888', fontSize: '14px' }}>Admin Panel Login</p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontWeight: '600', color: '#333', fontSize: '14px' }}>Username</label>
            <input
              type="text"
              placeholder="Enter username"
              value={form.username}
              onChange={e => setForm({ ...form, username: e.target.value })}
              required
              style={{
                padding: '12px 14px',
                borderRadius: '8px',
                border: '2px solid #eee',
                fontSize: '15px',
                outline: 'none',
                transition: 'border 0.2s',
              }}
              onFocus={e => e.target.style.border = '2px solid #f02d34'}
              onBlur={e => e.target.style.border = '2px solid #eee'}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontWeight: '600', color: '#333', fontSize: '14px' }}>Password</label>
            <input
              type="password"
              placeholder="Enter password"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              required
              style={{
                padding: '12px 14px',
                borderRadius: '8px',
                border: '2px solid #eee',
                fontSize: '15px',
                outline: 'none',
                transition: 'border 0.2s',
              }}
              onFocus={e => e.target.style.border = '2px solid #f02d34'}
              onBlur={e => e.target.style.border = '2px solid #eee'}
            />
          </div>

          {error && (
            <div style={{ background: '#fff0f0', border: '1px solid #f02d34', borderRadius: '8px', padding: '10px', color: '#f02d34', fontSize: '14px', textAlign: 'center' }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              padding: '14px',
              backgroundColor: loading ? '#ccc' : '#f02d34',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: loading ? 'not-allowed' : 'pointer',
              marginTop: '5px',
              transition: 'background 0.2s'
            }}
          >
            {loading ? 'Logging in...' : '🔐 Login to Admin Panel'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
