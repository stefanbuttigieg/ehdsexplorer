import { Link, useIsFocused, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SymbolView } from "expo-symbols";
import { Pressable, ScrollView, Text, View } from "react-native";

import { ArticleRow, ArticleSeparator } from "@/components/app/ArticleRow";
import { DisplayText } from "@/components/ui/DisplayText";
import { Shelf } from "@/components/ui/Shelf";
import { dayCount, daysUntil, formatDate, nextMilestone } from "@/lib/dates";
import { readable } from "@/lib/layout";
import { useLibrary } from "@/lib/library";
import { progress } from "@/lib/reading";
import {
  articles,
  articlesInChapter,
  type Chapter,
  chapters,
  getArticle,
  keyArticles,
  placeOf,
  roman,
} from "@/lib/regulation";
import { symbolProps } from "@/lib/symbols";
import { useTabInsets } from "@/lib/tab-insets";
import { fonts, radius, useAppColorScheme, useMasthead, useThemeColors } from "@/lib/theme";

const ALL = articles.map((a) => a.n);
const CHAPTER_CARD = 208;

function ChapterCard({ chapter }: { chapter: Chapter }) {
  const { library } = useLibrary();
  const colors = useThemeColors();
  const dark = useAppColorScheme() === "dark";
  const { done, total } = progress(
    library,
    articlesInChapter(chapter.n).map((a) => a.n),
  );
  return (
    <Link href={{ pathname: "/chapter/[id]", params: { id: String(chapter.n) } }} asChild>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`Chapter ${chapter.n}, ${chapter.title}, ${done} of ${total} read`}
        className="bg-card p-inset active:opacity-80"
        style={{
          width: CHAPTER_CARD,
          minHeight: 148,
          borderRadius: radius.card,
          borderWidth: 1,
          borderColor: dark ? "rgba(255,255,255,0.10)" : "rgba(23,33,43,0.07)",
          boxShadow: dark ? undefined : "0 1px 2px rgba(23,33,43,0.06), 0 6px 14px rgba(23,33,43,0.06)",
        }}
      >
        <Text style={{ fontFamily: fonts.display }} className="text-[28px] leading-[34px] text-primary">
          {roman(chapter.n)}
        </Text>
        <Text className="mt-stack flex-1 text-[15px] leading-[20px] text-foreground">{chapter.title}</Text>
        <View className="mt-item h-[4px] overflow-hidden rounded-full bg-secondary">
          <View style={{ width: `${(done / total) * 100}%`, backgroundColor: colors.primary }} className="h-[4px] rounded-full" />
        </View>
        <Text style={{ fontVariant: ["tabular-nums"] }} className="mt-stack text-[13px] leading-[18px] text-muted-foreground">
          {done} of {total} read
        </Text>
      </Pressable>
    </Link>
  );
}

export default function ReadScreen() {
  const { library } = useLibrary();
  const router = useRouter();
  const focused = useIsFocused();
  const insets = useTabInsets(true);
  const colors = useThemeColors();
  const paper = useMasthead();

  const overall = progress(library, ALL);
  const current = getArticle(library.last ?? 1) ?? articles[0]!;
  const started = library.last !== null;
  const unreadKey = keyArticles.filter((a) => !library.read.includes(a.n)).slice(0, 5);
  const upcoming = nextMilestone(new Date());

  return (
    <View className="flex-1 bg-background">
      {focused ? <StatusBar style="light" /> : null}
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 32 }} contentInsetAdjustmentBehavior="never">
        <View style={{ backgroundColor: paper.ground, paddingTop: insets.top + 16 }} className="px-margin pb-margin">
          <View style={readable}>
            <Text style={{ fontFamily: fonts.heading, color: paper.quiet, letterSpacing: 0.2 }} className="text-[13px] leading-[18px]">
              EHDS Explorer
            </Text>
            <Text style={{ color: paper.quiet }} className="mt-group text-[15px] leading-[20px]">
              {started ? "Continue reading" : "Start reading"}
            </Text>
            <DisplayText size={56} family={fonts.display} letterSpacing={-1.5} fit style={{ color: paper.ink, lineHeight: 66 }}>
              {`Article ${current.n}`}
            </DisplayText>
            <Text style={{ color: paper.ink }} className="mt-inline text-[17px] leading-[24px]">
              {current.title}
            </Text>
            <Text style={{ color: paper.quiet }} className="mt-inline text-[13px] leading-[18px]">
              {placeOf(current)}
            </Text>

            <Link href={{ pathname: "/article/[n]", params: { n: String(current.n) } }} asChild>
              <Pressable
                accessibilityRole="link"
                accessibilityLabel={`${started ? "Continue" : "Start"} with Article ${current.n}`}
                style={{ backgroundColor: paper.ink, borderRadius: radius.control }}
                className="mt-margin min-h-[52px] flex-row items-center justify-center gap-stack px-inset active:opacity-80"
              >
                <Text style={{ fontFamily: fonts.heading, color: paper.ground }} className="text-[17px] leading-[24px]">
                  {started ? "Continue" : "Start"}
                </Text>
                <SymbolView {...symbolProps("arrow.right")} size={18} tintColor={paper.ground} />
              </Pressable>
            </Link>

            <View style={{ backgroundColor: paper.track }} className="mt-margin h-[4px] overflow-hidden rounded-full">
              <View
                style={{ width: `${(overall.done / overall.total) * 100}%`, backgroundColor: paper.ink }}
                className="h-[4px] rounded-full"
              />
            </View>
            <Text style={{ color: paper.quiet, fontVariant: ["tabular-nums"] }} className="mt-stack text-[13px] leading-[18px]">
              {overall.done} of {overall.total} articles read
            </Text>
          </View>
        </View>

        {upcoming ? (
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={`${upcoming.title} on ${formatDate(upcoming.date)}, in ${dayCount(daysUntil(upcoming.date, new Date()))}`}
            onPress={() => router.navigate("/dates")}
            className="min-h-[64px] flex-row items-center gap-item px-margin py-item active:bg-secondary"
          >
            <SymbolView {...symbolProps("calendar")} size={22} tintColor={colors.primary} />
            <View className="flex-1">
              <Text className="text-[17px] leading-[22px] text-foreground">{upcoming.title}</Text>
              <Text className="text-[13px] leading-[18px] text-muted-foreground">{formatDate(upcoming.date)}</Text>
            </View>
            <Text style={{ fontFamily: fonts.heading, fontVariant: ["tabular-nums"] }} className="text-[17px] leading-[22px] text-primary">
              {dayCount(daysUntil(upcoming.date, new Date()))}
            </Text>
          </Pressable>
        ) : null}

        <View style={readable} className="mt-item px-margin">
          <Text accessibilityRole="header" style={{ fontFamily: fonts.heading }} className="text-[22px] leading-[28px] text-foreground">
            Chapters
          </Text>
        </View>
        <View className="mt-item">
          <Shelf
            data={chapters}
            keyExtractor={(chapter) => String(chapter.n)}
            itemWidth={CHAPTER_CARD}
            accessibilityLabel="Chapters"
            renderItem={(chapter) => <ChapterCard chapter={chapter} />}
          />
        </View>

        <View style={readable} className="mt-stack">
          <Text
            accessibilityRole="header"
            style={{ fontFamily: fonts.heading }}
            className="px-margin text-[22px] leading-[28px] text-foreground"
          >
            Key provisions
          </Text>
          <View className="mt-stack">
            {unreadKey.map((article, i) => (
              <View key={article.n}>
                {i > 0 ? <ArticleSeparator /> : null}
                <ArticleRow article={article} />
              </View>
            ))}
            {unreadKey.length > 0 ? <ArticleSeparator /> : null}
            <Link href={{ pathname: "/chapter/[id]", params: { id: "key" } }} asChild>
              <Pressable accessibilityRole="link" className="min-h-[52px] flex-row items-center px-margin active:bg-secondary">
                <Text className="flex-1 text-[17px] leading-[24px] text-primary">All {keyArticles.length} key provisions</Text>
                <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={colors.mutedForeground} />
              </Pressable>
            </Link>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
