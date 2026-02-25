import { doc, getDoc } from "firebase/firestore";
import { db } from "../config/firebase";
import { useEffect, useState } from "react";

export const useCurrentPlan = (planName) => {
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPlan = async () => {
      if (!planName) return;

      try {
        const ref = doc(db, "plans", planName);
        const snap = await getDoc(ref);

        if (snap.exists()) {
          setPlan(snap.data());
        }
      } catch (err) {
        console.error("Error get plan:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchPlan();
  }, [planName]);

  return { plan, loading };
};