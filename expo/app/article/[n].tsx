import { Link, Stack, useLocalSearchParams, useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useCallback, useEffect, useRef } from "react";
import { type NativeScrollEvent, type NativeSyntheticEvent, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { pageOptions } from "@/components/app/stack";
import { HeaderActions } from "@/components/native";
import { success, tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { useLibrary } from "@/lib/library";
import { bodySize, markRead, openArticle, progress, setTextSize, toggleSaved } from "@/lib/reading";
import { articles, articlesInChapter, getArticle, getChapter, nextArticle, placeOf, roman } from "@/lib/regulation";
import { symbolProps } from "@/lib/symbols";
import { fonts, useThemeColors } from "@/lib/theme";

const POINT = /^\((?:[a-z]{1,2}|[ivx]+|\d+)\)\s/;

export default function ArticleScreen() {
  const { n } = useLocalSearchParams<{ n: string }>();
  const { library, update } = useLibrary();
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const article = getArticle(Number(n));
  const number = article?.n;

  useEffect(() => {
    if (number !== undefined) update((current) => openArticle(current, number));
  }, [number, update]);

  // Read once the end of the text has been on screen; short articles count as soon as they are laid out.
  const viewport = useRef(0);
  const content = useRef(0);
  const finish = useCallback(() => {
    if (number === undefined) return;
    update((current) => {
      if (current.read.includes(number)) return current;
      success();
      return markRead(current, number);
    });
  }, [number, update]);
  const checkEnd = (offset: number) => {
    if (viewport.current > 0 && content.current > 0 && offset + viewport.current >= content.current - 120) finish();
  };
  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => checkEnd(event.nativeEvent.contentOffset.y);

  if (!article) {
    return (
      <>
        <Stack.Screen options={pageOptions("Article", colors)} />
        <View className="flex-1 items-center justify-center gap-item bg-background px-margin">
          <Text style={{ fontFamily: fonts.heading }} className="text-center text-[22px] leading-[28px] text-foreground">
            The Regulation has 105 articles
          </Text>
          <Text className="text-center text-[15px] leading-[21px] text-muted-foreground">There is no Article {n}.</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.replace("/")}
            className="min-h-[48px] items-center justify-center rounded-control bg-primary px-margin active:opacity-80"
          >
            <Text style={{ fontFamily: fonts.heading }} className="text-[17px] text-primary-foreground">
              Back to reading
            </Text>
          </Pressable>
        </View>
      </>
    );
  }

  const saved = library.saved.includes(article.n);
  const read = library.read.includes(article.n);
  const size = bodySize[library.textSize];
  const next = nextArticle(article.n);
  const chapter = getChapter(article.chapter);
  const chapterProgress = progress(
    library,
    articlesInChapter(article.chapter).map((a) => a.n),
  );
  const chapterDone = read && chapterProgress.done === chapterProgress.total;
  const allDone = read && library.read.length >= articles.length;
  const paragraphs = article.text.split(/\n+/).filter((p) => p.trim().length > 0);

  return (
    <>
      <Stack.Screen options={pageOptions(`Article ${article.n}`, colors)} />
      <HeaderActions
        tint={colors.primary}
        actions={[
          {
            icon: saved ? "bookmark.fill" : "bookmark",
            label: saved ? "Remove from saved" : "Save",
            onPress: () => {
              tick();
              update((current) => toggleSaved(current, article.n));
            },
          },
          {
            icon: "textformat.size",
            android: "format_size",
            label: "Text size",
            menu: [
              { label: "Small text", onPress: () => update((current) => setTextSize(current, "small")) },
              { label: "Medium text", onPress: () => update((current) => setTextSize(current, "medium")) },
              { label: "Large text", onPress: () => update((current) => setTextSize(current, "large")) },
            ],
          },
        ]}
      />
      <ScrollView
        className="flex-1 bg-background"
        contentInsetAdjustmentBehavior="automatic"
        scrollEventThrottle={64}
        onScroll={onScroll}
        onLayout={(event) => {
          viewport.current = event.nativeEvent.layout.height;
          checkEnd(0);
        }}
        onContentSizeChange={(_, height) => {
          content.current = height;
          checkEnd(0);
        }}
        contentContainerStyle={{ ...readable, paddingHorizontal: 20, paddingTop: 8, paddingBottom: insets.bottom + 32 }}
      >
        <Text className="text-[13px] leading-[18px] text-muted-foreground">
          {placeOf(article)}
          {chapter ? ` · ${chapter.title}` : ""}
        </Text>
        <Text accessibilityRole="header" style={{ fontFamily: fonts.display }} className="mt-stack text-[28px] leading-[36px] text-foreground">
          {article.title}
        </Text>

        <View className="mt-margin gap-item">
          {paragraphs.map((paragraph, i) => (
            <Text
              key={i}
              selectable
              style={{ fontSize: size, lineHeight: Math.round(size * 1.5), paddingLeft: POINT.test(paragraph) ? 16 : 0 }}
              className="text-foreground"
            >
              {paragraph.trim()}
            </Text>
          ))}
        </View>

        <View className="mt-pause gap-item">
          {allDone ? (
            <View accessible className="items-center gap-stack py-inset">
              <SymbolView {...symbolProps("checkmark.circle.fill")} size={40} tintColor={colors.primary} />
              <Text style={{ fontFamily: fonts.display }} className="text-center text-[22px] leading-[28px] text-foreground">
                All 105 articles read
              </Text>
              <Text style={{ fontFamily: fonts.heading, letterSpacing: 0.2 }} className="text-[13px] leading-[18px] text-muted-foreground">
                EHDS Explorer
              </Text>
            </View>
          ) : chapterDone ? (
            <View accessible className="flex-row items-center gap-stack">
              <SymbolView {...symbolProps("checkmark.circle.fill")} size={22} tintColor={colors.primary} />
              <Text style={{ fontFamily: fonts.heading }} className="flex-1 text-[17px] leading-[24px] text-foreground">
                Chapter {roman(article.chapter)} read in full
              </Text>
            </View>
          ) : read ? (
            <View accessible className="flex-row items-center gap-stack">
              <SymbolView {...symbolProps("checkmark.circle.fill")} size={22} tintColor={colors.primary} />
              <Text style={{ fontVariant: ["tabular-nums"] }} className="flex-1 text-[15px] leading-[20px] text-muted-foreground">
                Read · {chapterProgress.done} of {chapterProgress.total} in Chapter {roman(article.chapter)}
              </Text>
            </View>
          ) : null}

          {next ? (
            <Link href={{ pathname: "/article/[n]", params: { n: String(next.n) } }} replace asChild>
              <Pressable
                accessibilityRole="link"
                accessibilityLabel={`Next, Article ${next.n}, ${next.title}`}
                className="min-h-[64px] flex-row items-center gap-item rounded-control bg-primary px-inset py-item active:opacity-80"
              >
                <View className="flex-1">
                  <Text style={{ fontFamily: fonts.heading }} className="text-[17px] leading-[24px] text-primary-foreground">
                    {next.chapter !== article.chapter ? `Start Chapter ${roman(next.chapter)}` : `Next: Article ${next.n}`}
                  </Text>
                  <Text numberOfLines={2} className="text-[13px] leading-[18px] text-primary-foreground">
                    {next.title}
                  </Text>
                </View>
                <SymbolView {...symbolProps("arrow.right")} size={20} tintColor={colors.primaryForeground} />
              </Pressable>
            </Link>
          ) : (
            <Pressable
              accessibilityRole="button"
              onPress={() => router.dismissTo("/")}
              className="min-h-[52px] items-center justify-center rounded-control bg-primary px-inset active:opacity-80"
            >
              <Text style={{ fontFamily: fonts.heading }} className="text-[17px] leading-[24px] text-primary-foreground">
                Back to the chapters
              </Text>
            </Pressable>
          )}
        </View>
      </ScrollView>
    </>
  );
}
