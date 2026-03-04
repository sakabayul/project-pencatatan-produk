import { Navigate, useMatches } from "react-router-dom";
import { useAuth } from "@/app/hooks";
import { canUseFeature } from "@/utils/planLimit";

export default function RequireAuth({ children }) {
  const { isAuthenticated, subscriptions, loading } = useAuth();
  const matches = useMatches();

  if (loading) return <div>Loading...</div>;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // 🔥 ambil feature dari route aktif
  const currentRoute = matches[matches.length - 1];
  const requiredFeature = currentRoute?.handle?.feature;

  if (
    requiredFeature &&
    !canUseFeature(subscriptions, requiredFeature)
  ) {
    return <Navigate to="/pricing" replace />;
  }

  return children;
}