"use client";

import { useState } from "react";
import SavedArticles from "@/components/SavedArticles/SavedArticles";
import css from "./ProfileTabs.module.css";

type Tab = "saved" | "own";

export default function ProfileTabs() {
  const [tab, setTab] = useState<Tab>("saved");

  return (
    <section className="surface">
      <div className={`container ${css.content}`}>
        <div className={css.tabs}>
          <button
            type="button"
            className={tab === "saved" ? css.active : css.tab}
            onClick={() => setTab("saved")}
          >
            Збережені статті
          </button>
          <button
            type="button"
            className={tab === "own" ? css.active : css.tab}
            onClick={() => setTab("own")}
          >
            Мої статті
          </button>
        </div>

        {tab === "saved" && <SavedArticles />}
        {/* Вкладку «Мої статті» заповнить таска №13 */}
        {tab === "own" && <p>Тут будуть ваші статті</p>}
      </div>
    </section>
  );
}
