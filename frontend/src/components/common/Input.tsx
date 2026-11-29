import React, { InputHTMLAttributes, forwardRef, ReactNode, useState } from 'react'
import { clsx } from 'clsx'
import { IoEyeOutline, IoEyeOffOutline } from 'react-icons/io5'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  helperText?: string
  leftIcon?: ReactNode
  rightIcon?: ReactNode
  /**
   * Set true when the input is on a dark background (e.g. login/register pages).
   * Controls text colour, label colour and browser-autofill overrides.
   * Also auto-detected when className contains 'bg-slate-950' or 'bg-slate-900'.
   */
  isDarkBg?: boolean
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      helperText,
      leftIcon,
      rightIcon,
      className,
      id,
      type,
      isDarkBg: isDarkBgProp,
      ...props
    },
    ref
  ) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined)
    const [showPassword, setShowPassword] = useState(false)

    // Determine effective type (handle password toggle)
    const isPasswordField = type === 'password'
    const effectiveType = isPasswordField ? (showPassword ? 'text' : 'password') : type

    // isDarkBg: explicit prop wins, otherwise detect from className
    const isDarkBg =
      isDarkBgProp ??
      (className?.includes('bg-slate-950') ||
        className?.includes('bg-slate-900') ||
        className?.includes('bg-gray-900') ||
        className?.includes('bg-gray-950') ||
        false)

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className={clsx(
              'block text-xs font-semibold uppercase tracking-wider mb-1.5',
              isDarkBg ? 'text-slate-300' : 'text-slate-700 dark:text-slate-300'
            )}
          >
            {label}
            {props.required && <span className="text-red-500 ml-1">*</span>}
          </label>
        )}
        <div className="relative rounded-lg shadow-sm">
          {leftIcon && (
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
              {leftIcon}
            </div>
          )}
          <input
            id={inputId}
            ref={ref}
            type={effectiveType}
            className={clsx(
              // Base layout & transitions
              'block w-full rounded-lg border text-sm px-3.5 py-2.5 transition-colors focus:outline-none focus:ring-2',
              // Light-mode: dark text on white background
              !isDarkBg &&
                'bg-white text-slate-900 placeholder:text-slate-400 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500',
              // Dark-mode: white text on dark background — always explicit
              isDarkBg && 'text-white placeholder:text-slate-500',
              // Icon padding
              leftIcon && 'pl-10',
              (rightIcon || isPasswordField) && 'pr-10',
              // Border & focus ring
              error
                ? 'border-red-400 focus:border-red-500 focus:ring-red-400/20'
                : !isDarkBg
                  ? 'border-slate-300 dark:border-slate-700 focus:border-amber-500 focus:ring-amber-500/20'
                  : 'focus:border-amber-500 focus:ring-amber-500/20',
              // Autofill class: triggers dedicated CSS rule in index.css
              isDarkBg && 'autofill-dark',
              // Caller className last (bg-slate-950, border-slate-700, etc.)
              className
            )}
            style={
              isDarkBg
                ? {
                    // Belt-and-suspenders: also set via inline style so React-managed
                    // values are always white regardless of Tailwind purge order.
                    WebkitTextFillColor: 'white',
                    caretColor: 'white',
                  }
                : undefined
            }
            {...props}
          />
          {/* Password visibility toggle */}
          {isPasswordField && (
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-200 transition-colors"
              tabIndex={-1}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? (
                <IoEyeOffOutline className="h-4 w-4" />
              ) : (
                <IoEyeOutline className="h-4 w-4" />
              )}
            </button>
          )}
          {rightIcon && !isPasswordField && (
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400">
              {rightIcon}
            </div>
          )}
        </div>
        {error && <p className="mt-1.5 text-xs text-red-500 font-medium">{error}</p>}
        {!error && helperText && (
          <p
            className={clsx(
              'mt-1 text-xs',
              isDarkBg ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400'
            )}
          >
            {helperText}
          </p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'
export default Input
