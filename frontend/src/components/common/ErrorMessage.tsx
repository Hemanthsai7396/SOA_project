import React from 'react'
import { IoAlertCircle, IoRefresh } from 'react-icons/io5'
import Button from './Button'

export interface ErrorMessageProps {
  title?: string
  message: string
  onRetry?: () => void
  className?: string
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({
  title = 'An error occurred',
  message,
  onRetry,
  className = '',
}) => {
  return (
    <div
      className={`rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/20 p-5 text-red-900 dark:text-red-200 ${className}`}
    >
      <div className="flex items-start gap-3">
        <IoAlertCircle className="h-6 w-6 text-red-500 shrink-0 mt-0.5" />
        <div className="flex-1">
          <h4 className="text-sm font-semibold">{title}</h4>
          <p className="mt-1 text-xs text-red-700 dark:text-red-300 leading-relaxed">{message}</p>
          {onRetry && (
            <div className="mt-3">
              <Button
                variant="outline"
                size="sm"
                onClick={onRetry}
                leftIcon={<IoRefresh className="h-4 w-4" />}
                className="border-red-300 dark:border-red-800 text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/40"
              >
                Retry
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ErrorMessage
