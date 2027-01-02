"use client";

import HabbitsArticles from "@/components/HabbitsArticles/HabbitsArticles";
import Loader from "@/components/Loader/Loader";
import { useAuthStore } from "@/lib/store/authStore";

export default function SavedArticles() {
  const status = useAuthStore((state) => state.status);
  const userId = useAuthStore((state) => state.user?._id);

  if (status !== "authenticated" || !userId) {
    return <Loader />;
  }

  return <HabbitsArticles key={userId} source="saved" authorId={userId} />;
}
