import { useCallback } from 'react'
import { AuthBarrierProvider } from '../../features/auth/index.js'
import { useCart } from '../../features/cart/index.js'
import { navigateWithRouter } from '../../shared/utils/routerNavigation.js'
import { resumePendingAuthAction } from '../use-cases/resumePendingAuthAction.js'

export function AuthActionProvider({ children }) {
  const { addItem } = useCart()

  const handleResumePendingAction = useCallback(
    (pendingAction) => resumePendingAuthAction({
      ...pendingAction,
      addItem,
      navigate: navigateWithRouter,
    }),
    [addItem]
  )

  return (
    <AuthBarrierProvider
      onResumePendingAction={handleResumePendingAction}
      onLoginRequested={() => navigateWithRouter('/login')}
    >
      {children}
    </AuthBarrierProvider>
  )
}
