import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { authAPI, notificationAPI } from '../../../utils/api';
import '../../../css/dashboard.css'; // ✅ Yo nai dashboard CSS ho

const NAV_ITEMS = [
  {
    id: 'dashboard', label: 'Dashboard', path: '/user/dashboard',
    icon: <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
  },
  {
    id: 'products', label: 'Browse Products', path: '/user/products',
    icon: <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
  },
  {
    id: 'cart', label: 'My Cart', path: '/user/cart',
    icon: <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
  },
  {
    id: 'wishlist', label: 'Wishlist', path: '/user/wishlist',
    icon: <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
  },
  {
    id: 'orders', label: 'Order History', path: '/user/orders',
    icon: <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/><line x1="12" y1="11" x2="12" y2="17"/><line x1="9" y1="14" x2="15" y2="14"/></svg>
  },
  {
    id: 'profile', label: 'Profile', path: '/user/profile',
    icon: <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
  },
  {
    id: 'addresses', label: 'Addresses', path: '/user/addresses',
    icon: <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
  },
];

export default function DashboardLayout({ cartCount = 0 }) {
  const navigate = useNavigate();
  const location = useLocation();
  const notifRef = useRef(null);

  const [notifOpen, setNotifOpen]         = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [user, setUser]                   = useState({ name: 'User', initials: 'U', plan: 'Premium Member' });
  const [searchVal, setSearchVal]         = useState('');

  const currentPage = NAV_ITEMS.find(n => location.pathname.startsWith(n.path))?.id || 'dashboard';
  const unreadCount = notifications.filter(n => !n.is_read).length;

  useEffect(() => {
    notificationAPI.getAll().then(r => setNotifications(r.data)).catch(() => {});
    authAPI.getMe().then(r => {
      setUser({
        name    : r.data.name,
        initials: r.data.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2),
        plan    : r.data.plan || 'Premium Member',
      });
    }).catch(() => {});
  }, []);

  useEffect(() => {
    function handleClick(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    }
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  function markRead(id) {
    notificationAPI.markRead(id).catch(() => {});
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
  }

  function handleLogout() {
    localStorage.removeItem('token');
    navigate('/login');
  }

  return (
    <>
      <aside className="sidebar">
        <div className="sidebar-brand">
          <h1>Liquor Ghar</h1>
          <p>24/7 Beverage Delivery</p>
        </div>
        <nav id="sidebar-nav">
          {NAV_ITEMS.map(n => (
            <button
              key={n.id}
              className={`nav-item${currentPage === n.id ? ' active' : ''}`}
              onClick={() => navigate(n.path)}
            >
              {n.icon}
              <span>{n.label}</span>
              {n.id === 'cart' && cartCount > 0 && (
                <span className="cart-badge">{cartCount}</span>
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <button className="nav-item" onClick={handleLogout}>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="main-wrap">
        <header className="header">
          <div className="search-bar">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input
              type="text"
              placeholder="Search products, orders..."
              value={searchVal}
              onChange={e => setSearchVal(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && searchVal.trim())
                  navigate(`/user/products?search=${encodeURIComponent(searchVal.trim())}`);
              }}
            />
          </div>

          <div className="header-right">
            <div className="notif-wrapper" ref={notifRef}>
              <button className="notif-btn" onClick={() => setNotifOpen(o => !o)}>
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                  <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
                </svg>
                {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
              </button>
              {notifOpen && (
                <div className="notif-dropdown" id="notif-dropdown">
                  <div className="notif-header">Notifications</div>
                  <div id="notif-list">
                    {notifications.map(n => (
                      <button
                        key={n.id}
                        className={`notif-item${n.is_read ? '' : ' unread'}`}
                        onClick={() => markRead(n.id)}
                      >
                        <p>{n.message}</p>
                        <p>{n.time_ago || n.created_at}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="header-user">
              <div className="user-avatar">{user.initials}</div>
              <div className="user-info">
                <p>{user.name}</p>
                <p>{user.plan}</p>
              </div>
            </div>
          </div>
        </header>

        <main id="main-content">
          <Outlet />
        </main>
      </div>
    </>
  );
}