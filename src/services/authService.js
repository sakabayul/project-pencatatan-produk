import {
  doc,
  getDoc,
  setDoc,
  addDoc,
  collection,
  serverTimestamp,
  query,
  where,
  getDocs,
  limit
} from "firebase/firestore"
import { db } from "@/lib/firebase"

export async function handleUserLogin(user) {

  const userRef = doc(db, "users", user.uid)
  const userSnap = await getDoc(userRef)

  let userData
  let workspaceId

  // =============================
  // 1️⃣ USER BELUM ADA (FIRST LOGIN)
  // =============================

  if (!userSnap.exists()) {

    // 🔍 cari default plan
    const planQuery = query(
      collection(db, "plans"),
      where("isDefault", "==", true)
    )

    const planSnap = await getDocs(planQuery)

    if (planSnap.empty) {
      throw new Error("Default plan tidak ditemukan!")
    }

    const planId = planSnap.docs[0].id

    workspaceId = user.uid

    // create user
    userData = {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL,
      workspaceId: workspaceId,
      role: "owner",
      createdAt: serverTimestamp(),
    }

    await setDoc(userRef, userData)

    // create workspace
    const workspaceRef = doc(db, "workspaces", workspaceId)

    await setDoc(workspaceRef, {
      name: `${user.displayName}'s Workspace`,
      ownerId: user.uid,
      createdAt: serverTimestamp(),
    })

    // create subscription
    await addDoc(collection(db, "subscriptions"), {
      workspaceId: workspaceId,
      planId: planId,
      status: "active",
      billingCycle: "monthly",
      startDate: serverTimestamp(),
      endDate: null,
      provider: "manual",
      createdAt: serverTimestamp(),
    })

    return userData
  }

  // =============================
  // 2️⃣ USER SUDAH ADA
  // =============================

  userData = userSnap.data()
  workspaceId = userData.workspaceId

  if (!workspaceId) {
    throw new Error("WorkspaceId tidak ditemukan pada user!")
  }

  // =============================
  // 3️⃣ CEK WORKSPACE
  // =============================

  const workspaceRef = doc(db, "workspaces", workspaceId)
  const workspaceSnap = await getDoc(workspaceRef)

  if (!workspaceSnap.exists()) {
    throw new Error("Workspace tidak ditemukan!")
  }

  // =============================
  // 4️⃣ CEK SUBSCRIPTION
  // =============================

  const subQuery = query(
    collection(db, "subscriptions"),
    where("workspaceId", "==", workspaceId),
    limit(1)
  )

  const subSnap = await getDocs(subQuery)

  if (subSnap.empty) {
    throw new Error("Subscription tidak ditemukan!")
  }

  return userData
}