import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import resume from "@/data/resume.json";

export type SiteData = typeof resume;

const Ctx = createContext<{ data: SiteData; refresh: () => void; loading: boolean }>({
  data: resume as SiteData,
  refresh: () => {},
  loading: true,
});

function deepMerge<T>(base: T, patch: Partial<T> | undefined | null): T {
  if (!patch || typeof patch !== "object") return base;
  if (Array.isArray(patch)) return patch as unknown as T;
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const k of Object.keys(patch)) {
    const pv = (patch as Record<string, unknown>)[k];
    const bv = (base as Record<string, unknown>)?.[k];
    if (pv && typeof pv === "object" && !Array.isArray(pv) && bv && typeof bv === "object" && !Array.isArray(bv)) {
      out[k] = deepMerge(bv, pv as Record<string, unknown>);
    } else {
      out[k] = pv;
    }
  }
  return out as T;
}

export function SiteDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<SiteData>(resume as SiteData);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const { data: row } = await supabase
        .from("site_settings")
        .select("data")
        .eq("id", "singleton")
        .maybeSingle();
      if (row?.data && typeof row.data === "object" && Object.keys(row.data as object).length > 0) {
        setData(deepMerge(resume as SiteData, row.data as Partial<SiteData>));
      } else {
        setData(resume as SiteData);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const ch = supabase
      .channel("site-settings-stream")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "site_settings" },
        () => load(),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, []);

  // Toggle a global <html> class so CSS can render shimmer placeholders
  // behind every data-driven element while the first fetch resolves. This
  // lets sections opt-in via [data-skel] without each one needing its own
  // loading branch.
  useEffect(() => {
    const root = document.documentElement;
    if (loading) root.classList.add("data-loading");
    else root.classList.remove("data-loading");
    return () => root.classList.remove("data-loading");
  }, [loading]);

  return <Ctx.Provider value={{ data, refresh: load, loading }}>{children}</Ctx.Provider>;
}

export const useSiteData = () => useContext(Ctx);
