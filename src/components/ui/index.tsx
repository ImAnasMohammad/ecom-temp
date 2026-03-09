/**
 * Select — Styled native select element.
 */
import React, { forwardRef } from 'react';
import { SelectOption } from '../../types';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: SelectOption[];
  placeholder?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, options, placeholder, className = '', ...props }, ref) => (
    <div className="flex flex-col gap-1">
      {label && <label className="text-sm font-medium text-ink-700 font-body">{label}</label>}
      <select
        ref={ref}
        className={`
          w-full rounded-lg border bg-white px-4 py-2.5 text-ink-900
          font-body text-sm transition-all duration-200
          focus:outline-none focus:ring-2 focus:ring-brand-400
          ${error ? 'border-red-400' : 'border-ink-200 hover:border-ink-300'}
          ${className}
        `}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  )
);
Select.displayName = 'Select';

// ============================================================
// Badge
// ============================================================
interface BadgeProps {
  children: React.ReactNode;
  color?: 'green' | 'amber' | 'red' | 'blue' | 'purple' | 'gray';
  className?: string;
}

const badgeColors = {
  green:  'bg-green-100 text-green-800',
  amber:  'bg-amber-100 text-amber-800',
  red:    'bg-red-100 text-red-800',
  blue:   'bg-blue-100 text-blue-800',
  purple: 'bg-purple-100 text-purple-800',
  gray:   'bg-ink-100 text-ink-700',
};

export const Badge: React.FC<BadgeProps> = ({ children, color = 'gray', className = '' }) => (
  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium font-body ${badgeColors[color]} ${className}`}>
    {children}
  </span>
);

// ============================================================
// Modal
// ============================================================
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

const modalSizes = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl' };

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, size = 'md' }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink-900/60 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative bg-white rounded-2xl shadow-2xl w-full ${modalSizes[size]} animate-slide-up`}>
        {title && (
          <div className="flex items-center justify-between px-6 py-4 border-b border-ink-100">
            <h2 className="font-display text-xl font-semibold text-ink-900">{title}</h2>
            <button onClick={onClose} className="text-ink-400 hover:text-ink-700 transition-colors text-2xl leading-none">×</button>
          </div>
        )}
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};

// ============================================================
// Spinner
// ============================================================
export const Spinner: React.FC<{ size?: 'sm' | 'md' | 'lg'; className?: string }> = ({ size = 'md', className = '' }) => {
  const sizes = { sm: 'h-4 w-4', md: 'h-8 w-8', lg: 'h-12 w-12' };
  return (
    <svg className={`animate-spin text-brand-500 ${sizes[size]} ${className}`} viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
};

// ============================================================
// EmptyState
// ============================================================
export const EmptyState: React.FC<{ icon?: string; title: string; description?: string; action?: React.ReactNode }> = ({
  icon = '📦', title, description, action
}) => (
  <div className="flex flex-col items-center justify-center py-20 text-center">
    <span className="text-5xl mb-4">{icon}</span>
    <h3 className="font-display text-xl font-semibold text-ink-800 mb-2">{title}</h3>
    {description && <p className="text-sm text-ink-500 font-body max-w-sm mb-6">{description}</p>}
    {action}
  </div>
);

// ============================================================
// ConfirmDialog
// ============================================================
interface ConfirmDialogProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen, onConfirm, onCancel, title, message, confirmLabel = 'Confirm', danger = false,
}) => (
  <Modal isOpen={isOpen} onClose={onCancel} size="sm">
    <div className="text-center">
      <div className={`mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full ${danger ? 'bg-red-100' : 'bg-brand-100'}`}>
        <span className="text-2xl">{danger ? '⚠️' : '❓'}</span>
      </div>
      <h3 className="font-display text-lg font-semibold text-ink-900 mb-2">{title}</h3>
      <p className="text-sm text-ink-500 font-body mb-6">{message}</p>
      <div className="flex gap-3 justify-center">
        <button onClick={onCancel} className="px-4 py-2 rounded-lg border border-ink-200 text-ink-600 hover:bg-ink-50 font-body text-sm transition-colors">
          Cancel
        </button>
        <button
          onClick={onConfirm}
          className={`px-4 py-2 rounded-lg text-white font-body text-sm transition-colors ${danger ? 'bg-red-500 hover:bg-red-600' : 'bg-brand-600 hover:bg-brand-700'}`}
        >
          {confirmLabel}
        </button>
      </div>
    </div>
  </Modal>
);

// ============================================================
// Toast
// ============================================================
interface ToastProps {
  message: string;
  type?: 'success' | 'error' | 'info' | 'warning';
  onClose: () => void;
}

const toastStyles = {
  success: 'bg-green-50 border-green-200 text-green-800',
  error:   'bg-red-50 border-red-200 text-red-800',
  info:    'bg-blue-50 border-blue-200 text-blue-800',
  warning: 'bg-amber-50 border-amber-200 text-amber-800',
};

const toastIcons = { success: '✓', error: '✕', info: 'ℹ', warning: '⚠' };

export const Toast: React.FC<ToastProps> = ({ message, type = 'info', onClose }) => (
  <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border shadow-lg animate-slide-up font-body text-sm ${toastStyles[type]}`}>
    <span className="font-bold">{toastIcons[type]}</span>
    <span>{message}</span>
    <button onClick={onClose} className="ml-auto opacity-60 hover:opacity-100 text-lg leading-none">×</button>
  </div>
);
