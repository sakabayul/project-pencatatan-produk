import {
  doc,
  collection,
  serverTimestamp,
  runTransaction,
  query,
  where,
  getDocs
} from "firebase/firestore"
import { db } from "@/lib/firebase"

export async function handleUserLogin(user) {
  const userRef = doc(db, "users", user.uid)

  // 🔍 cari default plan
  const planQuery = query(
    collection(db, "plans"),
    where("isDefault", "==", true)
  )
  const planSnap = await getDocs(planQuery)

  if (planSnap.empty) {
    throw new Error("Default plan tidak ditemukan")
  }

  const planId = planSnap.docs[0].id

  return await runTransaction(db, async (transaction) => {
    const userSnap = await transaction.get(userRef)

    // ✅ kalau user sudah ada → stop
    if (userSnap.exists()) {
      return userSnap.data()
    }

    // 🔹 buat workspace (ID pakai UID biar tidak double)
    const workspaceRef = doc(db, "workspaces", user.uid)

    transaction.set(workspaceRef, {
      name: `${user.displayName}'s Workspace`,
      ownerId: user.uid,
      status: "active",
      createdAt: serverTimestamp(),
    })

    // 🔹 buat subscription
    const subscriptionRef = doc(collection(db, "subscriptions"))

    transaction.set(subscriptionRef, {
      workspaceId: workspaceRef.id,
      planId: planId,
      status: "active",
      billingCycle: "monthly",
      startDate: serverTimestamp(),
      endDate: null,
      provider: "manual",
      createdAt: serverTimestamp(),
    })

    // 🔹 buat user
    transaction.set(userRef, {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL,
      workspaceId: workspaceRef.id,
      role: "owner",
      createdAt: serverTimestamp(),
    })

    // 🔹 update workspace -> subscription
    transaction.update(workspaceRef, {
      subscriptionId: subscriptionRef.id,
    })

    return user
  })
}