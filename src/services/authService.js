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
  updateDoc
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

    // =============================
    // 🔍 CEK DEFAULT PLAN
    // =============================
    const planQuery = query(
      collection(db, "plans"),
      where("isDefault", "==", true)
    )

    const planSnap = await getDocs(planQuery)

    if (planSnap.empty) {
      throw new Error("Default plan tidak ditemukan!")
    }

    if (planSnap.size > 1) {
      throw new Error("Data plan tidak valid!")
    }

    const planId = planSnap.docs[0].id

    workspaceId = user.uid

    // =============================
    // 👤 CREATE USER
    // =============================
    userData = {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL,
      workspaceId: workspaceId,
      role: "owner",
      createdAt: serverTimestamp(),
      lastLoginAt: serverTimestamp()
    }

    try {
      await setDoc(userRef, userData)
    // eslint-disable-next-line no-unused-vars
    } catch (error) {
      throw new Error("Gagal membuat user di database")
    }

    // =============================
    // 🏢 CREATE WORKSPACE
    // =============================
    const workspaceRef = doc(db, "workspaces", workspaceId)

    try {
      await setDoc(workspaceRef, {
        name: `${user.displayName? user.displayName+"'s Workspace" : "My Workspace"}`,
        ownerId: user.uid,
        createdAt: serverTimestamp(),
      })
    // eslint-disable-next-line no-unused-vars
    } catch (error) {
      throw new Error("Gagal membuat workspace")
    }

    // =============================
    // 💳 CREATE SUBSCRIPTION
    // =============================
    try {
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
    // eslint-disable-next-line no-unused-vars
    } catch (error) {
      throw new Error("Gagal membuat subscription")
    }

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
  // UPDATE LAST LOGIN
  // =============================

  try {
    await updateDoc(userRef, {
      lastLoginAt: serverTimestamp()
    })
  } catch (error) {
    console.error("Gagal update lastLoginAt", error)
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
    where("workspaceId", "==", workspaceId)
  )

  const subSnap = await getDocs(subQuery)

  if (subSnap.empty) {
    throw new Error("Subscription tidak ditemukan!")
  }

  if (subSnap.size > 1) {
    throw new Error("Ada kesalahan pada sistem subscription!")
  }

  return userData
}