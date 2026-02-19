import {
  collection,
  addDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  deleteDoc,
  doc,
} from "firebase/firestore"
import { db } from "@/lib/firebase"

// ======================
// 🔥 LISTEN SALES
// ======================
export function listenSales(workspaceId, callback) {
  const q = query(
    collection(db, "sales"),
    where("workspaceId", "==", workspaceId),
    orderBy("createdAt", "desc")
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
// 🔥 CREATE SALE
// ======================
export async function createSale(workspaceId, data) {
  return await addDoc(collection(db, "sales"), {
    workspaceId,
    items: data.items,
    total: data.total,
    discountValue: data.discountValue,
    finalTotal: data.finalTotal,
    paymentMethod: data.paymentMethod,
    cashierId: data.cashierId,
    namePenjaga: data.namePenjaga,
    createdAt: serverTimestamp(),
  })
}

// ======================
// ❌ DELETE
// ======================
export async function deleteSaleById(id) {
  await deleteDoc(doc(db, "sales", id))
}