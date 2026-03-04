// src/services/firestore/saasService.js

import {
  collection,
  doc,
  query,
  where,
  onSnapshot,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase"

// ============================
// 🏢 WORKSPACES
// ============================

// 🔥 Realtime workspace by userId
export const listenWorkspaceByUser = (userId, callback) => {
  const q = query(collection(db, "workspaces"), where("ownerId", "==", userId));

  return onSnapshot(q, (snapshot) => {
    const data = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    callback(data[0] || null); // biasanya 1 workspace
  });
};

// 🔥 Get workspace by ID
export const getWorkspaceById = async (workspaceId) => {
  const ref = doc(db, "workspaces", workspaceId);
  const snap = await getDoc(ref);

  if (!snap.exists()) return null;

  return {
    id: snap.id,
    ...snap.data(),
  };
};

// 🔥 Update plan di workspace
export const updateWorkspacePlan = async (workspaceId, planId) => {
  const ref = doc(db, "workspaces", workspaceId);

  await updateDoc(ref, {
    planId,
    updatedAt: serverTimestamp(),
  });
};



// ============================
// 💳 PLANS
// ============================

// 🔥 Ambil semua plan (one time fetch)
export const getPlans = async () => {
  const snap = await getDocs(collection(db, "plans"));

  return snap.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
};

// 🔥 realtime plans (optional)
export const listenPlans = (callback) => {
  return onSnapshot(collection(db, "plans"), (snapshot) => {
    const data = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    callback(data);
  });
};



// ============================
// 📦 SUBSCRIPTIONS
// ============================

// 🔥 listen subscription berdasarkan workspace
export const listenSubscriptionByWorkspace = (workspaceId, callback) => {
  const q = query(
    collection(db, "subscriptions"),
    where("workspaceId", "==", workspaceId)
  );

  return onSnapshot(q, async (snapshot) => {
    if (snapshot.empty) {
      callback(null);
      return;
    }

    const subDoc = snapshot.docs[0];
    const subData = {
      id: subDoc.id,
      ...subDoc.data(),
    };

    // 🔥 ambil data plan
    let planData = null;

    if (subData.planId) {
      const planRef = doc(db, "plans", subData.planId);
      const planSnap = await getDoc(planRef);

      if (planSnap.exists()) {
        planData = planSnap.data();
      }
    }

    // 🔥 merge subscription + plan
    const result = {
      ...subData,
      planName: planData?.name || null,
      planLimit: planData?.limits || null,
      features: planData?.features || null,
    };

    callback(result);
  });
};

// 🔥 create subscription
export const createSubscription = async ({
  workspaceId,
  planId,
  status = "active",
  startDate,
  endDate,
}) => {
  const ref = await addDoc(collection(db, "subscriptions"), {
    workspaceId,
    planId,
    status,
    startDate,
    endDate,
    createdAt: serverTimestamp(),
  });

  return ref.id;
};