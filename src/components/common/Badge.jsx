import { classNames } from '../../utils/helpers';

const statusMap = {
  // Quotation statuses
  Draft: 'status-draft',
  Sent: 'status-sent',
  Accepted: 'status-accepted',
  Expired: 'status-expired',
  Cancelled: 'status-cancelled',
  // Invoice statuses
  Paid: 'status-paid',
  Pending: 'status-pending',
  Overdue: 'status-overdue',
  Partial: 'status-partial',
  // User statuses
  Active: 'bg-emerald-100 text-emerald-700',
  Inactive: 'bg-gray-100 text-gray-500',
  // Role
  Admin: 'bg-purple-100 text-purple-700',
  Manager: 'bg-blue-100 text-blue-700',
  Staff: 'bg-gray-100 text-gray-600',
};

const Badge = ({ status, children, className = '', dot = false }) => {
  const statusClass = statusMap[status] || 'bg-gray-100 text-gray-600';
  return (
    <span className={classNames('badge', statusClass, className)}>
      {dot && (
        <span className={classNames('w-1.5 h-1.5 rounded-full mr-1.5 bg-current opacity-70')} />
      )}
      {children || status}
    </span>
  );
};

export default Badge;
