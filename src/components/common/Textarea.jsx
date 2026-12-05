import { forwardRef } from 'react';
import { classNames } from '../../utils/helpers';

const Textarea = forwardRef(({
  label,
  error,
  hint,
  rows = 3,
  className = '',
  containerClassName = '',
  required,
  ...props
}, ref) => {
  return (
    <div className={classNames('flex flex-col gap-1', containerClassName)}>
      {label && (
        <label className="label">
          {label}
          {required && <span className="text-danger ml-0.5">*</span>}
        </label>
      )}
      <textarea
        ref={ref}
        rows={rows}
        aria-invalid={!!error}
        className={classNames(
          'input-field resize-y min-h-[80px]',
          error ? 'border-danger ring-1 ring-danger' : '',
          className
        )}
        {...props}
      />
      {error && (
        <p role="alert" className="text-xs text-danger mt-0.5">{error}</p>
      )}
      {hint && !error && (
        <p className="text-xs text-gray-400 mt-0.5">{hint}</p>
      )}
    </div>
  );
});

Textarea.displayName = 'Textarea';
export default Textarea;
