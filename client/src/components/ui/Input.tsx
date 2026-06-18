import type { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export default function Input({ label, error, className = '', id, ...props }: InputProps) {
  const inputId = id || label?.replace(/\s+/g, '-').toLowerCase();

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-semibold text-gray-700 mb-1.5">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`w-full px-4 py-2.5 border-2 rounded-xl text-sm
          focus:outline-none focus:ring-4 focus:ring-primary-100 focus:border-primary-400
          transition-all duration-200 bg-white
          placeholder:text-gray-300
          ${error ? 'border-rose-300 focus:ring-rose-100 focus:border-rose-400' : 'border-gray-200 hover:border-gray-300'}
          ${className}`}
        {...props}
      />
      {error && <p className="mt-1.5 text-xs text-rose-500 font-medium">{error}</p>}
    </div>
  );
}
