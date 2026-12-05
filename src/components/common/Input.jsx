import { forwardRef, useState } from 'react';
import { FiEye, FiEyeOff } from 'react-icons/fi';
import { classNames } from '../../utils/helpers';

const Input = forwardRef(({
  label,
  error,
  hint,
  type = 'text',
  icon,
  iconRight,
  className = '',
  containerClassName = '',
  required,
  ...props
}, ref) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className={classNames('flex flex-col gap-1', containerClassName)}>
      {label && (
        <label className="label">
          {label}
          {required && <span className="text-danger ml-0.5">*</span>}
        </label>
      )}
      <div className="relative">
        {icon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
            {icon}
          </span>
        )}
        <input
          ref={ref}
          type={inputType}
          aria-invalid={!!error}
          aria-describedby={error ? `${props.name}-error` : undefined}
          className={classNames(
            'input-field',
            icon ? 'pl-9' : '',
            isPassword || iconRight ? 'pr-10' : '',
            error ? 'border-danger ring-1 ring-danger focus:ring-danger focus:border-danger' : '',
            className
          )}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setShowPassword((s) => !s)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
          </button>
        )}
        {iconRight && !isPassword && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
            {iconRight}
          </span>
        )}
      </div>
      {error && (
        <p id={`${props.name}-error`} role="alert" className="text-xs text-danger mt-0.5">
          {error}
        </p>
      )}
      {hint && !error && (
        <p className="text-xs text-gray-400 mt-0.5">{hint}</p>
      )}
    </div>
  );
});

Input.displayName = 'Input';
export default Input;
