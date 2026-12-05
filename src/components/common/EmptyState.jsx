import { motion } from 'framer-motion';
import Button from './Button';

const EmptyState = ({
  icon,
  title = 'No data found',
  description = '',
  action,
  actionLabel,
  actionIcon,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-16 px-6 text-center"
    >
      {icon && (
        <div className="w-16 h-16 rounded-2xl bg-gradient-light flex items-center justify-center mb-4 text-primary-400 text-3xl">
          {icon}
        </div>
      )}
      <h3 className="text-base font-semibold text-gray-800 mb-1">{title}</h3>
      {description && <p className="text-sm text-gray-400 max-w-sm mb-5">{description}</p>}
      {action && actionLabel && (
        <Button onClick={action} icon={actionIcon}>
          {actionLabel}
        </Button>
      )}
    </motion.div>
  );
};

export default EmptyState;
