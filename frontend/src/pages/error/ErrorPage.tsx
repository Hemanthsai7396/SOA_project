import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Button from '../../components/common/Button'
import {
  IoAlertCircleOutline,
  IoConstructOutline,
  IoWarningOutline,
  IoHomeOutline,
  IoArrowBackOutline,
  IoLockClosedOutline,
  IoCloudOfflineOutline,
} from 'react-icons/io5'

export interface ErrorPageProps {
  code?: '401' | '403' | '404' | '500' | '503'
  title?: string
  message?: string
}

export const ErrorPage: React.FC<ErrorPageProps> = ({ code = '404', title, message }) => {
  const navigate = useNavigate()

  const config = {
    '401': {
      icon: <IoLockClosedOutline className="h-16 w-16 text-amber-500" />,
      defaultTitle: 'Authentication Required',
      defaultMessage:
        'Your authentication token has expired or is invalid. Please sign in to access the BuildAsset fleet platform.',
      actionLabel: 'Sign In',
      actionPath: '/login',
    },
    '403': {
      icon: <IoAlertCircleOutline className="h-16 w-16 text-red-500" />,
      defaultTitle: 'Access Forbidden',
      defaultMessage:
        'Access denied: You do not have the required administrative role to view or execute operations on this resource.',
      actionLabel: 'Return to Dashboard',
      actionPath: '/dashboard',
    },
    '404': {
      icon: <IoConstructOutline className="h-16 w-16 text-amber-500" />,
      defaultTitle: 'Resource Not Found',
      defaultMessage:
        'The requested machinery record, rental lease, or page could not be located in the BuildAsset logistics system.',
      actionLabel: 'Back to Home',
      actionPath: '/',
    },
    '500': {
      icon: <IoWarningOutline className="h-16 w-16 text-red-500" />,
      defaultTitle: 'Internal System Error',
      defaultMessage:
        'An unexpected internal error occurred within the microservice cluster. Our engineering logs have captured the incident.',
      actionLabel: 'Retry Operation',
      actionPath: '/dashboard',
    },
    '503': {
      icon: <IoCloudOfflineOutline className="h-16 w-16 text-amber-500" />,
      defaultTitle: 'Service Temporarily Unavailable',
      defaultMessage:
        'The BuildAsset API Gateway or backend microservices are currently starting up or undergoing maintenance. Please try again shortly.',
      actionLabel: 'Retry Connection',
      actionPath: '/dashboard',
    },
  }[code] || {
    icon: <IoWarningOutline className="h-16 w-16 text-amber-500" />,
    defaultTitle: 'System Notice',
    defaultMessage: 'An operational issue occurred.',
    actionLabel: 'Back to Dashboard',
    actionPath: '/dashboard',
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-6 font-sans text-slate-100 selection:bg-amber-500 selection:text-slate-950">
      <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900/90 p-8 sm:p-10 shadow-2xl text-center space-y-6">
        <div className="flex justify-center">
          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 shadow-inner">
            {config.icon}
          </div>
        </div>

        <div className="space-y-2">
          <div className="font-mono text-3xl font-black text-amber-500">{code}</div>
          <h1 className="text-xl sm:text-2xl font-black text-white">{title || config.defaultTitle}</h1>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-md mx-auto">
            {message || config.defaultMessage}
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button
            variant="secondary"
            size="md"
            onClick={() => navigate(-1)}
            leftIcon={<IoArrowBackOutline className="h-4 w-4" />}
            className="w-full sm:w-auto"
          >
            Go Back
          </Button>

          <Link to={config.actionPath} className="w-full sm:w-auto">
            <Button
              variant="primary"
              size="md"
              leftIcon={<IoHomeOutline className="h-4 w-4" />}
              className="w-full sm:w-auto"
            >
              {config.actionLabel}
            </Button>
          </Link>
        </div>

        <div className="pt-4 border-t border-slate-800 text-[11px] text-slate-500">
          BuildAsset Logistics &bull; Enterprise Fleet Gateway
        </div>
      </div>
    </div>
  )
}

export const Error401 = () => <ErrorPage code="401" />
export const Error403 = () => <ErrorPage code="403" />
export const Error404 = () => <ErrorPage code="404" />
export const Error500 = () => <ErrorPage code="500" />
export const Error503 = () => <ErrorPage code="503" />

export default ErrorPage
