import { classNames } from '../../utils/helpers';

const Loader = ({ size = 'md', className = '', label = 'Loading...' }) => {
  const sizes = { sm: 'w-4 h-4 border-2', md: 'w-7 h-7 border-2', lg: 'w-10 h-10 border-3' };
  return (
    <div className={classNames('flex flex-col items-center justify-center gap-2', className)} role="status" aria-label={label}>
      <div className={classNames('rounded-full border-primary-200 border-t-primary-500 animate-spin', sizes[size])} />
      {size !== 'sm' && <span className="text-xs text-gray-400">{label}</span>}
    </div>
  );
};

export const PageLoader = () => (
  <div className="flex items-center justify-center min-h-screen bg-surface">
    <Loader size="lg" />
  </div>
);

export default Loader;
