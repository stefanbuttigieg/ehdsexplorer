import { useMemo } from "react";
import { Link } from "@/lib/router-compat";
import { useQuery } from "@tanstack/react-query";
import { MessageSquare, TrendingUp } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useImplementingActs } from "@/hooks/useImplementingActs";

interface Chip {
  key: string;
  label: string;
  to: string;
  live?: boolean;
}

const FALLBACK = ["Secondary use", "Electronic health records", "Opt-out rights", "Health data access bodies", "Patient summary"];
const MAX_CHIPS = 7;
const MIN_SEARCHES = 3; // a search must recur before it can be "popular"
const MIN_SEARCHES_UNMATCHED = 15; // searches unrelated to a known topic need far more

// Stable per-day shuffle so chips rotate daily without jumping on every render
const dailyShuffle = <T,>(arr: T[]) => {
  const seed = Math.floor(Date.now() / 86400000);
  return arr
    .map((v, i) => ({ v, r: Math.sin(seed * 9301 + i * 49297) }))
    .sort((a, b) => a.r - b.r)
    .map((x) => x.v);
};

export const PopularTopicChips = ({ searchOnly = false, maxChips = MAX_CHIPS }: { searchOnly?: boolean; maxChips?: number } = {}) => {
  const { data: acts = [] } = useImplementingActs();
  const { data: topics = [] } = useQuery({
    queryKey: ["popular-topic-chips"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("topic_article_index")
        .select("topic")
        .eq("is_active", true)
        .limit(200);
      if (error) throw error;
      return Array.from(new Set((data ?? []).map((d) => d.topic).filter(Boolean)));
    },
    staleTime: 1000 * 60 * 30,
  });
  const { data: counts = [] } = useQuery({
    queryKey: ["search-query-counts"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("search_query_counts")
        .select("query, search_count")
        .order("search_count", { ascending: false })
        .limit(500);
      if (error) throw error;
      return data ?? [];
    },
    staleTime: 1000 * 60 * 10,
  });

  const chips = useMemo<Chip[]>(() => {
    const live: Chip[] = (searchOnly ? [] : acts)
      .filter((a) => a.status === "feedback")
      .slice(0, 2)
      .map((a) => ({
        key: `act-${a.id}`,
        label: `Feedback open: ${a.articleReference}`,
        to: `/implementing-acts/${a.id}`,
        live: true,
      }));
    // Score each topic by searches that match it (exact or containing the topic)
    const score = (t: string) => {
      const tl = t.toLowerCase();
      return counts.reduce(
        (s, c) => (c.query === tl || c.query.includes(tl) || tl.includes(c.query) ? s + c.search_count : s),
        0,
      );
    };
    // Top real searches first (counts are already sorted desc).
    // Only promote searches that are genuinely repeated, look like real words,
    // and relate to a known topic (or are very frequent), so one-off typos never show.
    const topicLower = topics.map((t) => t.toLowerCase());
    const relatesToTopic = (q: string) =>
      topicLower.some((t) => t === q || t.includes(q) || q.includes(t));
    const topSearches = counts
      .filter((c) => {
        const q = c.query.trim().toLowerCase();
        if (q.length < 3 || q.length > 40) return false;
        if (!/^[\p{L}\p{N}][\p{L}\p{N} .()'\-]*$/u.test(q)) return false;
        if (c.search_count < MIN_SEARCHES) return false;
        return relatesToTopic(q) || c.search_count >= MIN_SEARCHES_UNMATCHED;
      })
      .slice(0, 3)
      .map((c) => c.query.charAt(0).toUpperCase() + c.query.slice(1));
    const seen = new Set(topSearches.map((q) => q.toLowerCase()));
    const base = topics.length ? dailyShuffle(topics) : FALLBACK;
    const pool = [
      ...topSearches,
      ...base
        .filter((t) => !seen.has(t.toLowerCase()))
        .map((t, i) => ({ t, s: score(t), i }))
        .sort((a, b) => b.s - a.s || a.i - b.i)
        .map((x) => x.t),
    ];
    const topicChips: Chip[] = pool.slice(0, maxChips - live.length).map((t) => ({
      key: `t-${t}`,
      label: t,
      to: `/search?q=${encodeURIComponent(t)}`,
    }));
    return [...live, ...topicChips];
  }, [acts, topics, counts, searchOnly, maxChips]);

  if (!chips.length) return null;

  return (
    <nav aria-label="Popular topics" className="mt-4 flex flex-wrap justify-center gap-2">
      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground mr-1">
        <TrendingUp className="h-3.5 w-3.5" /> Popular:
      </span>
      {chips.map((c) => (
        <Link
          key={c.key}
          to={c.to}
          className={
            c.live
              ? "inline-flex items-center gap-1 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-medium text-primary hover:bg-primary/20 transition-colors"
              : `inline-flex ${searchOnly ? 'min-h-11 max-w-full break-words' : ''} items-center rounded-full border border-border bg-background px-3 py-1 text-xs text-foreground hover:border-primary hover:text-primary transition-colors`
          }
        >
          {c.live && <MessageSquare className="h-3 w-3" />}
          {c.label}
        </Link>
      ))}
    </nav>
  );
};
