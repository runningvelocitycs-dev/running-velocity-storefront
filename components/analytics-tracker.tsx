"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { supabase } from "@/lib/supabase";

/** Hitung kunjungan per halaman sekali per sesi browser, tanpa cookie. */
export function AnalyticsTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!supabase || !pathname) return;
    const key = `rv-view:${pathname}`;
    try {
      if (window.sessionStorage.getItem(key)) return;
      window.sessionStorage.setItem(key, "1");
    } catch {
      // sessionStorage bisa diblokir; tetap lanjut tanpa penanda.
    }
    void supabase.from("page_views").insert({ path: pathname });
  }, [pathname]);

  return null;
}
