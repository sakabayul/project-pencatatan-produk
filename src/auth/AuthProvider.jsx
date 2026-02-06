import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { handleUserLogin } from "@/services/authService";
import { AuthContext } from "@/auth/AuthContext";
import { signOut } from "firebase/auth";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        if (firebaseUser) {
          const userData = await handleUserLogin(firebaseUser);
          setUser(userData);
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

  const logout = async () => {
    await signOut(auth)
    setUser(null)
  }

  if (!loading) {
    return (
      <AuthContext.Provider
        value={{
          user,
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
