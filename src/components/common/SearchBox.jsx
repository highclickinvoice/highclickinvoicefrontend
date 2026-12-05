import { FiSearch, FiX } from 'react-icons/fi';
import { classNames } from '../../utils/helpers';

const SearchBox = ({ value, onChange, placeholder = 'Search...', className = '' }) => {
  return (
    <div className={classNames('relative', className)}>
      <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="input-field pl-9 pr-8 h-9 text-sm"
        aria-label={placeholder}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
          aria-label="Clear search"
        >
          <FiX size={14} />
        </button>
      )}
    </div>
  );
};

export default SearchBox;
