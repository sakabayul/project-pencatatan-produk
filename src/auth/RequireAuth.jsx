import { Navigate, useMatches } from "react-router-dom"
import { useAuth } from "@/app/hooks"
import { canUseFeature } from "@/utils/planLimit"

export default function RequireAuth({ children }) {

  const { isAuthenticated, subscriptions } = useAuth()
  const matches = useMatches()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  const currentRoute = matches[matches.length - 1]
  const requiredFeature = currentRoute?.handle?.feature

  if (requiredFeature && !canUseFeature(subscriptions, requiredFeature)) {
    return <Navigate to="/pricing" replace />
  }

  return children
}