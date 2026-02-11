import { useEffect, useState } from "react"
import AnimatedLoading from "@/components/common/AnimatedLoading"
import FullPageLoading from "@/components/common/FullPageLoading"
import DotsLoading from "@/components/common/DotsLoading"

export default function AppLoader({ children }) {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const id = setTimeout(() => {
      setReady(true)
    }, 1000)

    return () => clearTimeout(id)
  }, [])

  if (!ready) {
    return <AnimatedLoading text="Menyiapkan aplikasi..." />
  }

  return children
}

