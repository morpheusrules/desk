import { motion, AnimatePresence } from 'motion/react';
import { LucideIcon } from 'lucide-react';

interface AnimatedActionButtonProps {
  // Text content
  idleText: string;
  loadingText: string;
  
  // Icons (optional)
  idleIcon?: LucideIcon;
  loadingIcon?: LucideIcon;
  
  // State
  isLoading: boolean;
  disabled?: boolean;
  
  // Handlers
  onClick: () => void;
  
  // Styling
  variant?: 'primary' | 'secondary' | 'dark' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  className?: string;
}

export function AnimatedActionButton({
  idleText,
  loadingText,
  idleIcon: IdleIcon,
  loadingIcon: LoadingIcon,
  isLoading,
  disabled = false,
  onClick,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
}: AnimatedActionButtonProps) {
  const isDisabled = disabled || isLoading;

  // Variant styles
  const variantStyles = {
    primary: isDisabled
      ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
      : 'bg-slate-900 hover:bg-slate-800 text-white',
    secondary: isDisabled
      ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
      : 'bg-white hover:bg-slate-50 text-slate-900 border border-slate-200',
    dark: isDisabled
      ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
      : 'bg-[#0F172A] hover:bg-slate-800 text-white shadow-lg shadow-slate-900/10',
    danger: isDisabled
      ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
      : 'bg-rose-600 hover:bg-rose-700 text-white',
  };

  // Size styles
  const sizeStyles = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  // Icon sizes
  const iconSizes = {
    sm: 14,
    md: 16,
    lg: 18,
  };

  return (
    <motion.button
      layout
      transition={{
        layout: { duration: 0.3, type: 'spring', stiffness: 300, damping: 30 },
      }}
      onClick={onClick}
      disabled={isDisabled}
      whileTap={isDisabled ? {} : { scale: 0.95 }}
      className={`
        ${fullWidth ? 'w-full' : 'w-auto'}
        ${sizeStyles[size]}
        ${variantStyles[variant]}
        rounded-lg shadow-sm flex items-center justify-center gap-2 
        transition-colors
        ${className}
      `}
      style={{ fontFamily: 'Inter, sans-serif', fontWeight: 600 }}
    >
      <AnimatePresence mode="wait">
        <motion.span
          key={isLoading ? 'loading' : 'idle'}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="flex items-center gap-2"
        >
          {isLoading ? (
            <>
              {LoadingIcon && <LoadingIcon size={iconSizes[size]} strokeWidth={2.5} className="animate-spin" />}
              {loadingText}
            </>
          ) : (
            <>
              {IdleIcon && <IdleIcon size={iconSizes[size]} strokeWidth={2.5} />}
              {idleText}
            </>
          )}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}