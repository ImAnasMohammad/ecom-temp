/**
 * Input — Reusable form input with label and error state.
 */

import React, { forwardRef } from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, leftIcon, className = '', ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1">
        {label && (
          <label className="text-sm font-medium text-ink-700 font-body">
            {label}
            {props.required && <span className="text-brand-500 ml-1">*</span>}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400">
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            className={`
              w-full rounded-lg border bg-white px-4 py-2.5 text-ink-900
              font-body text-sm transition-all duration-200
              placeholder:text-ink-300
              focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-brand-400
              disabled:bg-ink-50 disabled:cursor-not-allowed
              ${leftIcon ? 'pl-10' : ''}
              ${error
                ? 'border-red-400 focus:ring-red-300 focus:border-red-400'
                : 'border-ink-200 hover:border-ink-300'
              }
              ${className}
            `}
            {...props}
          />
        </div>
        {error && <p className="text-xs text-red-500 font-body">{error}</p>}
        {hint && !error && <p className="text-xs text-ink-400 font-body">{hint}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';
export default Input;
