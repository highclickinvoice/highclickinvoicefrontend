import { classNames } from '../../utils/helpers';

const Skeleton = ({ className = '', count = 1, height = 'h-4', rounded = 'rounded' }) => {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={classNames(
            'animate-pulse bg-gray-100',
            height,
            rounded,
            className
          )}
        />
      ))}
    </>
  );
};

export const CardSkeleton = ({ count = 4 }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="card p-5 space-y-3">
        <div className="flex justify-between">
          <Skeleton className="w-24" height="h-4" />
          <Skeleton className="w-10 h-10" rounded="rounded-xl" />
        </div>
        <Skeleton className="w-32" height="h-8" />
        <Skeleton className="w-20" height="h-3" />
      </div>
    ))}
  </div>
);

export default Skeleton;
