import {
  doc,
  getDoc,
  setDoc,
  addDoc,
  collection,
  serverTimestamp,
  query,
  where,
  getDocs
} from "firebase/firestore"
import { db } from "@/lib/firebase"

export async function handleUserLogin(user) {
  const userRef = doc(db, "users", user.uid)
  const userSnap = await getDoc(userRef)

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

  if (userSnap.exists()) {
    return userSnap.data()
  }

  // 1️⃣ create workspace
  const workspaceRef = await addDoc(collection(db, "workspaces"), {
    name: `${user.displayName}'s Workspace`,
    ownerId: user.uid,
    createdAt: serverTimestamp(),
  })

  // 2️⃣ create user dulu (penting!)
  const userData = {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
    workspaceId: workspaceRef.id,
    role: "owner",
    createdAt: serverTimestamp(),
  }

  await setDoc(userRef, userData)

  // 3️⃣ baru create subscription
  const subscriptionRef = await addDoc(collection(db, "subscriptions"), {
    workspaceId: workspaceRef.id,
    planId: planId,
    status: "active",
    billingCycle: "monthly",
    startDate: serverTimestamp(),
    endDate: null,
    provider: "manual",
    createdAt: serverTimestamp(),
  })

  // 4️⃣ link workspace -> subscription
  await setDoc(
    doc(db, "workspaces", workspaceRef.id),
    {
      subscriptionId: subscriptionRef.id,
    },
    { merge: true }
  )

  return userData
}