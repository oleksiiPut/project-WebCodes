"use client";

import { useQuery } from "@tanstack/react-query";
import { getOwnArticles } from "@/lib/api/clientApi";
import { useAuthStore } from "@/lib/store/authStore";
import AuthorInfo from "@/components/AuthorInfo/AuthorInfo";
import Loader from "@/components/Loader/Loader";
import css from "./ProfileInfo.module.css";

export default function ProfileInfo() {
    const user = useAuthStore((state) => state.user);

    const { data, isLoading } = useQuery({
      queryKey: ["my", user?._id, "count"],
        queryFn: () => getOwnArticles(1, 1),
      enabled: Boolean(user),
    });

    if (!user || isLoading) {
        return <Loader />; 
    }

    return (
        <section className="surface">
            <div className={`container ${css.info}`}>
                <AuthorInfo
                    avatarUrl={user.avatarUrl}
                    name={user.name}
                    articlesAmount={data?.totalArticles ?? 0}
                />
            </div>
        </section>
    );
}