import { useEffect, useState, useRef } from "react"
import { onAuthStateChanged, signOut } from "firebase/auth"
import { auth } from "@/lib/firebase"
import { handleUserLogin } from "@/services/authService"
import { listenSubscriptionByWorkspace } from "@/services/saasService"
import { AuthContext } from "@/auth/AuthContext"
import { doc, getDoc } from "firebase/firestore"
import { db } from "@/lib/firebase"

export default function AuthProvider({ children }) {

  const [user, setUser] = useState(null)
  const [workspace, setWorkspace] = useState(null)
  const [subscriptions, setSubscription] = useState(null)
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState(null)

  const subscriptionRef = useRef(null)

  useEffect(() => {

    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {

      try {

        if (!firebaseUser) {
          setUser(null)
          setWorkspace(null)
          setSubscription(null)
          setLoading(false)
          return
        }

        const userData = await handleUserLogin(firebaseUser)

        const workspaceRef = doc(db, "workspaces", userData.workspaceId)
        const workspaceSnap = await getDoc(workspaceRef)

        if (!workspaceSnap.exists()) {
          throw new Error("WORKSPACE_NOT_FOUND")
        }

        const workspaceData = {
          id: workspaceSnap.id,
          ...workspaceSnap.data(),
        }

        setUser(userData)
        setWorkspace(workspaceData)
        setAuthError(null)

        // listen subscription realtime
        subscriptionRef.current?.()

        subscriptionRef.current = listenSubscriptionByWorkspace(
          userData.workspaceId,
          (data) => {
            setSubscription(data)
          }
        )

      } catch (error) {

        console.error("Auth init error:", error)

        await signOut(auth)

        setUser(null)
        setWorkspace(null)
        setSubscription(null)
        setAuthError(error)

      } finally {
        setLoading(false)
      }

    })

    return () => {
      unsub()
      subscriptionRef.current?.()
    }

  }, [])

  const logout = async () => {

    try {

      subscriptionRef.current?.()

      await signOut(auth)

    } catch (error) {
      setAuthError(error)
    } finally {

      setUser(null)
      setWorkspace(null)
      setSubscription(null)

    }

  }

  if (loading) return null

  return (
    <AuthContext.Provider
      value={{
        user,
        workspace,
        subscriptions,
        authError,
        isAuthenticated: !!user,
        loading,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}