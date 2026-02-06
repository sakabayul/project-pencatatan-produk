import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  query,
  where,
  onSnapshot,
} from "firebase/firestore"
import { db } from "@/lib/firebase"

// 🔥 LISTEN (REALTIME)
export const listenGuards = (workspaceId, callback) => {
  const q = query(
    collection(db, "guards"),
    where("workspaceId", "==", workspaceId)
  )

  return onSnapshot(q, (snapshot) => {
    const data = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }))
    callback(data)
  })
}

// ➕ CREATE
export const addGuard = async (workspaceId, payload) => {
  await addDoc(collection(db, "guards"), {
    ...payload,
    workspaceId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

// ✏️ UPDATE
export const updateGuard = async (id, payload) => {
  await updateDoc(doc(db, "guards", id), {
    ...payload,
    updatedAt: serverTimestamp(),
  })
}

// ❌ DELETE
export const deleteGuard = async (id) => {
  await deleteDoc(doc(db, "guards", id))
}
