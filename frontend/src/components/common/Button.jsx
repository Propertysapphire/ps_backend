import React from 'react';

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  icon: Icon,
  iconPosition = 'right',
  loading = false,
  disabled = false,
  type = 'button',
  onClick,
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center font-bold tracking-wide transition-all rounded-full select-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

  const sizeStyles = {
    sm: 'px-4 py-2 text-xs',
    md: 'px-6 py-2.5 text-xs uppercase tracking-wider',
    lg: 'px-8 py-3.5 text-sm uppercase tracking-wider',
  };

  const variantStyles = {
    pulse: 'enquiry-pulse-btn text-[#102B50]',
    primary:
      'bg-[#102B50] hover:bg-[#174A85] text-white shadow-md hover:shadow-lg border border-transparent',
    royal:
      'bg-[#174A85] hover:bg-[#1B589F] text-white shadow-md hover:shadow-lg border border-white/20',
    gold:
      'bg-[#C6A15B] hover:bg-[#E5C378] text-[#102B50] shadow-md hover:shadow-lg',
    outline:
      'border-2 border-[#102B50] text-[#102B50] hover:bg-[#102B50] hover:text-white',
    'outline-gold':
      'border border-[#C6A15B] text-[#C6A15B] hover:bg-[#C6A15B] hover:text-[#102B50]',
    secondary:
      'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`${baseStyles} ${sizeStyles[size] || sizeStyles.md} ${
        variantStyles[variant] || variantStyles.primary
      } ${className}`}
      {...props}
    >
      {loading ? (
        <>
          <svg
            className="animate-spin -ml-1 mr-2 h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8v8H4z"
            />
          </svg>
          <span>Processing...</span>
        </>
      ) : (
        <>
          {Icon && iconPosition === 'left' && <Icon className="w-4 h-4 mr-2" />}
          <span>{children}</span>
          {Icon && iconPosition === 'right' && <Icon className="w-4 h-4 ml-2" />}
        </>
      )}
    </button>
  );
};

export default Button;
