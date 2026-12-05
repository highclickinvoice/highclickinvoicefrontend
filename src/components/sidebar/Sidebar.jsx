import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiGrid, FiUsers, FiPackage, FiFileText, FiCreditCard,
  FiBarChart2, FiSettings, FiUserCheck, FiLogOut,
  FiChevronDown, FiChevronRight, FiMenu,
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useApp } from '../../context/AppContext';
import { classNames } from '../../utils/helpers';

const NAV_ITEMS = [
  { label: 'Dashboard', icon: FiGrid, to: '/', exact: true },
  { label: 'Customers', icon: FiUsers, to: '/customers' },
  { label: 'Products', icon: FiPackage, to: '/products' },
  {
    label: 'Quotations', icon: FiFileText, to: '/quotations',
    children: [
      { label: 'All Quotations', to: '/quotations' },
      { label: 'Create Quotation', to: '/quotations/create' },
    ],
  },
  {
    label: 'Invoices', icon: FiCreditCard, to: '/invoices',
    children: [
      { label: 'All Invoices', to: '/invoices' },
      { label: 'Create Invoice', to: '/invoices/create' },
    ],
  },
  { label: 'Payments', icon: FiCreditCard, to: '/payments' },
  { label: 'Reports', icon: FiBarChart2, to: '/reports' },
  { label: 'Settings', icon: FiSettings, to: '/settings' },
  { label: 'Users', icon: FiUserCheck, to: '/users' },
];

const NavItem = ({ item, collapsed }) => {
  const [open, setOpen] = useState(false);
  const hasChildren = item.children && item.children.length > 0;

  if (hasChildren) {
    return (
      <div>
        <button
          onClick={() => setOpen((o) => !o)}
          className={classNames(
            'sidebar-link w-full',
            open ? 'bg-hover text-primary-600' : ''
          )}
        >
          <item.icon size={18} className="flex-shrink-0" />
          {!collapsed && (
            <>
              <span className="flex-1 text-left">{item.label}</span>
              {open ? <FiChevronDown size={14} /> : <FiChevronRight size={14} />}
            </>
          )}
        </button>
        <AnimatePresence>
          {open && !collapsed && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="pl-8 pt-1 pb-1 space-y-0.5">
                {item.children.map((child) => (
                  <NavLink
                    key={child.to}
                    to={child.to}
                    end={child.to === item.to}
                    className={({ isActive }) =>
                      classNames(
                        'flex items-center px-3 py-2 rounded-xl text-sm transition-all duration-200',
                        isActive
                          ? 'text-primary-600 font-medium bg-primary-50'
                          : 'text-gray-500 hover:text-primary-600 hover:bg-hover'
                      )
                    }
                  >
                    {child.label}
                  </NavLink>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <NavLink
      to={item.to}
      end={item.exact}
      className={({ isActive }) =>
        classNames('sidebar-link', isActive ? 'active' : '')
      }
      title={collapsed ? item.label : undefined}
    >
      <item.icon size={18} className="flex-shrink-0" />
      {!collapsed && <span>{item.label}</span>}
    </NavLink>
  );
};

const Sidebar = () => {
  const { user, logout } = useAuth();
  const { sidebarCollapsed, toggleSidebar } = useTheme();
  const { settings } = useApp();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <motion.aside
      animate={{ width: sidebarCollapsed ? 68 : 256 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="flex-shrink-0 h-screen bg-white border-r border-border shadow-sidebar flex flex-col overflow-hidden z-20"
    >
      {/* Logo */}
      <div className={classNames(
        'flex items-center gap-3 px-4 py-4 border-b border-border',
        sidebarCollapsed ? 'justify-center' : ''
      )}>
        <div className="w-9 h-9 rounded-xl bg-gradient-primary flex items-center justify-center flex-shrink-0 shadow-soft">
          <span className="text-white font-bold text-sm">HC</span>
        </div>
        {!sidebarCollapsed && (
          <motion.div
            initial={false}
            animate={{ opacity: 1 }}
            className="min-w-0"
          >
            <p className="text-sm font-bold text-gray-900 leading-tight truncate">{settings.name}</p>
            <p className="text-xs text-gray-400 truncate">{settings.tagline}</p>
          </motion.div>
        )}
        <button
          onClick={toggleSidebar}
          className="ml-auto flex-shrink-0 p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          aria-label="Toggle sidebar"
        >
          <FiMenu size={16} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5 scrollbar-thin">
        {NAV_ITEMS.map((item) => (
          <NavItem key={item.to} item={item} collapsed={sidebarCollapsed} />
        ))}
      </nav>

      {/* User section */}
      <div className="px-2 py-3 border-t border-border">
        <button
          onClick={handleLogout}
          className="sidebar-link w-full text-danger hover:bg-red-50 hover:text-danger"
          title={sidebarCollapsed ? 'Logout' : undefined}
        >
          <FiLogOut size={18} className="flex-shrink-0" />
          {!sidebarCollapsed && <span>Logout</span>}
        </button>

        {!sidebarCollapsed && (
          <NavLink
            to="/profile"
            className="flex items-center gap-3 px-3 py-2 mt-2 rounded-xl hover:bg-hover transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{user?.name}</p>
              <p className="text-xs text-gray-400 truncate">{user?.email}</p>
            </div>
          </NavLink>
        )}
      </div>
    </motion.aside>
  );
};

export default Sidebar;
