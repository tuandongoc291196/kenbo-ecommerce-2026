'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/v1/auth/admin')
      .then((r) => r.json())
      .then((res) => {
        if (res.ok && res.authenticated) {
          router.replace('/admin');
        }
      })
      .catch(() => {});
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/v1/auth/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'login', username, password })
      }).then((r) => r.json());

      if (res.ok && res.user) {
        router.replace('/admin');
        router.refresh();
      } else {
        setError(res.error || 'Đăng nhập thất bại');
      }
    } catch {
      setError('Không thể kết nối máy chủ');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(150deg, #FFFBF1, #FFF3D6 55%, #F2F7E3)',
        display: 'grid',
        placeItems: 'center',
        padding: 20
      }}
    >
      <div className="cell" style={{ width: '100%', maxWidth: 420, padding: 28 }}>
        <div style={{ textAlign: 'center', marginBottom: 18 }}>
          <div
            style={{
              width: 54,
              height: 54,
              borderRadius: 16,
              background: '#3A2817',
              color: '#F2B84B',
              display: 'grid',
              placeItems: 'center',
              fontFamily: "'Baloo 2'",
              fontWeight: 800,
              fontSize: '1.5rem',
              margin: '0 auto 10px'
            }}
          >
            K
          </div>
          <h1 style={{ fontSize: '1.65rem' }}>Kenbo Admin Backoffice</h1>
          <p style={{ marginTop: 4 }}>Đăng nhập tài khoản Quản trị viên để truy cập Dashboard</p>
        </div>

        {error && (
          <div className="verdict bad" style={{ marginBottom: 12, marginTop: 0 }}>
            {error}
          </div>
        )}

        <form className="co" onSubmit={handleSubmit}>
          <label>
            Tên đăng nhập hoặc Email *
            <input
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Nhập tên đăng nhập"
              autoComplete="username"
            />
          </label>

          <label>
            Mật khẩu *
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu"
              autoComplete="current-password"
            />
          </label>

          <button type="submit" className="btn btn-wood" style={{ width: '100%', marginTop: 18 }} disabled={loading}>
            {loading ? 'Đang xác thực...' : 'Đăng nhập vào Dashboard'}
          </button>
        </form>
      </div>
    </div>
  );
}
