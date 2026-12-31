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
        queryFn: ({ signal }) => getOwnArticles(1, 1, signal),
      enabled: Boolean(user?._id),
    });

    if (!user?._id || isLoading) {
        return <Loader />; 
    }

    if (!data) {
        return <p role="alert">Не вдалося завантажити кількість статей.</p>;
    }

    return (
        <section className="surface">
            <div className={`container ${css.info}`}>
                <AuthorInfo
                    avatarUrl={user.avatarUrl}
                    name={user.name}
                    articlesAmount={data.totalArticles}
                />
            </div>
        </section>
    );
}