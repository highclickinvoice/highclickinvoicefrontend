import { forwardRef } from 'react';
import { classNames } from '../../utils/helpers';

const Select = forwardRef(({
  label,
  error,
  hint,
  options = [],
  placeholder = 'Select...',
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
      <select
        ref={ref}
        aria-invalid={!!error}
        className={classNames(
          'input-field appearance-none cursor-pointer',
          error ? 'border-danger ring-1 ring-danger' : '',
          className
        )}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && (
        <p role="alert" className="text-xs text-danger mt-0.5">{error}</p>
      )}
      {hint && !error && (
        <p className="text-xs text-gray-400 mt-0.5">{hint}</p>
      )}
    </div>
  );
});

Select.displayName = 'Select';
export default Select;
