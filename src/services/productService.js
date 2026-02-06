import {
  collection,
  addDoc,
  doc,
  updateDoc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
  deleteDoc,
} from "firebase/firestore"
import { db } from "@/lib/firebase"

// ======================
// 🔥 CREATE PRODUCT
// ======================
export async function createProduct(workspaceId, data) {
  return await addDoc(collection(db, "products"), {
    name: data.name,
    priceBuy: data.priceBuy,
    priceSell: data.priceSell,
    stock: data.stock,
    workspaceId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

// ======================
// 🔥 UPDATE PRODUCT
// ======================
export async function updateProductById(productId, data) {
  const ref = doc(db, "products", productId)
  await updateDoc(ref, {
    ...data,
    updatedAt: serverTimestamp(),
  })
}

// ======================
// 🔥 UPDATE STOCK
// ======================
export async function updateProductStock(productId, newStock) {
  const ref = doc(db, "products", productId)
  await updateDoc(ref, {
    stock: newStock,
    updatedAt: serverTimestamp(),
  })
}

// ======================
// 🔥 REALTIME LISTENER
// ======================
export function listenProducts(workspaceId, callback) {
  const q = query(
    collection(db, "products"),
    where("workspaceId", "==", workspaceId)
  )

  return onSnapshot(q, (snapshot) => {
    const data = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))
    callback(data)
  })
}

// ======================
// 🔥 DELETE PRODUCT
// ======================
export async function deleteProduct(productId) {
  const ref = doc(db, "products", productId)
  await deleteDoc(ref)
}
