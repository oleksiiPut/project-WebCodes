"use client";

import HabbitsArticles from "@/components/HabbitsArticles/HabbitsArticles";
import { useAuthStore } from "@/lib/store/authStore";

export default function OwnArticles() {
  const userId = useAuthStore((state) => state.user?._id);

  if (!userId) return null;

  return <HabbitsArticles source="my" authorId={userId} />;
}
