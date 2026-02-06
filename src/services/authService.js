import { doc, getDoc, setDoc, addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

export async function handleUserLogin(user) {
  const userRef = doc(db, "users", user.uid);
  const userSnap = await getDoc(userRef);

  if (userSnap.exists()) {
    return userSnap.data();
  }

  // 1️⃣ create workspace
  const workspaceRef = await addDoc(collection(db, "workspaces"), {
    name: `${user.displayName}'s Workspace`,
    ownerId: user.uid,
    plan: "free",
    status: "active",
    createdAt: serverTimestamp(),
  });

  // 2️⃣ create user
  const userData = {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
    workspaceId: workspaceRef.id,
    createdAt: serverTimestamp(),
  };

  await setDoc(userRef, userData);

  return userData;
}