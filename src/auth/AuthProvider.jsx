import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { handleUserLogin } from "@/services/authService";
import { listenSubscriptionByWorkspace } from "@/services/saasService";
import { AuthContext } from "@/auth/AuthContext";
import { signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore"
import { db } from "@/lib/firebase"

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [workspace, setWorkspace] = useState(null)
  const [subscriptions, setSubscription] = useState(null)
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        if (firebaseUser) {
          // 🔥 1. pastikan user ada di DB
          const userData = await handleUserLogin(firebaseUser);

          // 🔥 2. ambil workspace berdasarkan workspaceId
          let workspaceData = null
          if (userData.workspaceId) {
            const workspaceRef = doc(db, "workspaces", userData.workspaceId)
            const workspaceSnap = await getDoc(workspaceRef)

            if (workspaceSnap.exists()) {
              workspaceData = {
                id: workspaceSnap.id,
                ...workspaceSnap.data(),
              }
            }
          }

          setUser(userData);
          setWorkspace(workspaceData)
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error("Auth init error ada apa ini?:", error);
        setUser(null);
      } 
        setLoading(false);
    });

    return () => unsub();
  }, []);

  useEffect(() => {
    if (!user?.workspaceId) return;

    const unsub = listenSubscriptionByWorkspace(user.workspaceId, (data) => {
      setSubscription(data);
    });

    return () => unsub();
  }, [user?.workspaceId]);


  const logout = async () => {
    await signOut(auth)
    setUser(null)
  }

  if (!subscriptions) return null;
  if (!loading) {
    return (
      <AuthContext.Provider
        value={{
          user,
          workspace,
          subscriptions,
          isAuthenticated: !!user,
          loading,
          logout
        }}
      >
        {children}
      </AuthContext.Provider>
    );
  }
}
