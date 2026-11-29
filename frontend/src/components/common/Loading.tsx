import React from 'react'

export interface LoadingProps {
  message?: string
  fullScreen?: boolean
}

export const Loading: React.FC<LoadingProps> = ({
  message = 'Loading data...',
  fullScreen = false,
}) => {
  const content = (
    <div className="flex flex-col items-center justify-center p-8 text-center">
      <div className="relative flex items-center justify-center">
        <div className="h-12 w-12 rounded-full border-4 border-amber-500/20 border-t-amber-500 animate-spin" />
        <div className="absolute h-6 w-6 rounded-full border-2 border-slate-700/20 border-b-slate-700 dark:border-b-amber-400 animate-spin" />
      </div>
      <p className="mt-4 text-sm font-medium text-slate-600 dark:text-slate-400">{message}</p>
    </div>
  )

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm">
        <div className="rounded-2xl bg-white dark:bg-slate-900 p-8 shadow-2xl border border-slate-200 dark:border-slate-800">
          {content}
        </div>
      </div>
    )
  }

  return content
}

export default Loading
