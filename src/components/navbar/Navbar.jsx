import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiSearch, FiBell, FiSun, FiMoon, FiUser, FiSettings, FiLogOut, FiChevronDown } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { formatDate } from '../../utils/formatters';
import { classNames } from '../../utils/helpers';

const NOTIFICATIONS = [
  { id: 1, message: 'Invoice INV2026004 is overdue', time: '2h ago', type: 'warning', read: false },
  { id: 2, message: 'Quotation HCS20259999 has expired', time: '1d ago', type: 'info', read: false },
  { id: 3, message: 'Payment received from Arun Kumar', time: '2d ago', type: 'success', read: true },
];

const Navbar = ({ title }) => {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const profileRef = useRef(null);
  const notifRef = useRef(null);

  const unreadCount = NOTIFICATIONS.filter((n) => !n.read).length;

  useEffect(() => {
    const handler = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const today = formatDate(new Date().toISOString());
  const dayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });

  return (
    <header className="h-14 bg-white border-b border-border flex items-center gap-3 px-5 flex-shrink-0 z-10">
      {/* Title */}
      <h1 className="text-base font-semibold text-gray-900 mr-2">{title}</h1>

      {/* Search */}
      <div className="relative flex-1 max-w-xs hidden md:block">
        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search here..."
          className="input-field pl-9 py-2 text-sm h-9 bg-surface"
          aria-label="Global search"
        />
      </div>

      <div className="flex items-center gap-1 ml-auto">
        {/* Date */}
        <div className="hidden lg:flex items-center gap-1 px-3 py-1.5 rounded-xl bg-surface border border-border text-xs text-gray-500">
          <span className="font-medium text-gray-700">{today}</span>
          <span className="text-gray-300">·</span>
          <span>{dayName}</span>
        </div>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl text-gray-500 hover:text-gray-700 hover:bg-surface transition-colors"
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? <FiSun size={17} /> : <FiMoon size={17} />}
        </button>

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            onClick={() => setNotifOpen((o) => !o)}
            className="relative p-2 rounded-xl text-gray-500 hover:text-gray-700 hover:bg-surface transition-colors"
            aria-label={`Notifications (${unreadCount} unread)`}
          >
            <FiBell size={17} />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-danger rounded-full border border-white" />
            )}
          </button>

          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 top-12 w-80 bg-white rounded-2xl border border-border shadow-modal z-50 overflow-hidden"
              >
                <div className="px-4 py-3 border-b border-border flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-gray-900">Notifications</h3>
                  {unreadCount > 0 && (
                    <span className="text-xs text-primary-500 font-medium">{unreadCount} unread</span>
                  )}
                </div>
                {NOTIFICATIONS.map((n) => (
                  <div
                    key={n.id}
                    className={classNames(
                      'px-4 py-3 border-b border-border/60 text-sm hover:bg-surface transition-colors cursor-pointer',
                      !n.read ? 'bg-primary-50/50' : ''
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <div className={classNames(
                        'w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0',
                        n.type === 'warning' ? 'bg-warning' : n.type === 'success' ? 'bg-success' : 'bg-info'
                      )} />
                      <div>
                        <p className="text-gray-700">{n.message}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{n.time}</p>
                      </div>
                    </div>
                  </div>
                ))}
                <div className="px-4 py-2.5 text-center">
                  <button className="text-xs text-primary-500 hover:text-primary-700 font-medium">
                    View all notifications
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Profile */}
        <div ref={profileRef} className="relative">
          <button
            onClick={() => setProfileOpen((o) => !o)}
            className="flex items-center gap-2 pl-2 pr-1 py-1 rounded-xl hover:bg-surface border border-transparent hover:border-border transition-all"
            aria-expanded={profileOpen}
          >
            <div className="w-7 h-7 rounded-full bg-gradient-primary flex items-center justify-center text-white text-xs font-bold">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <span className="hidden sm:block text-sm font-medium text-gray-700 max-w-[80px] truncate">{user?.name}</span>
            <FiChevronDown size={13} className={classNames('text-gray-400 transition-transform', profileOpen ? 'rotate-180' : '')} />
          </button>

          <AnimatePresence>
            {profileOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 top-11 w-52 bg-white rounded-2xl border border-border shadow-modal z-50 overflow-hidden"
              >
                <div className="px-4 py-3 border-b border-border">
                  <p className="text-sm font-semibold text-gray-900">{user?.name}</p>
                  <p className="text-xs text-gray-400 truncate">{user?.email}</p>
                  <span className="inline-block mt-1 text-xs bg-primary-100 text-primary-600 px-2 py-0.5 rounded-full font-medium">
                    {user?.role}
                  </span>
                </div>
                <div className="py-1">
                  <DropdownItem icon={FiUser} label="My Profile" onClick={() => { navigate('/profile'); setProfileOpen(false); }} />
                  <DropdownItem icon={FiSettings} label="Settings" onClick={() => { navigate('/settings'); setProfileOpen(false); }} />
                  <div className="border-t border-border my-1" />
                  <DropdownItem icon={FiLogOut} label="Logout" onClick={handleLogout} danger />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};

const DropdownItem = ({ icon: Icon, label, onClick, danger }) => (
  <button
    onClick={onClick}
    className={classNames(
      'flex items-center gap-3 w-full px-4 py-2.5 text-sm transition-colors hover:bg-surface',
      danger ? 'text-danger' : 'text-gray-700'
    )}
  >
    <Icon size={15} />
    {label}
  </button>
);

export default Navbar;
