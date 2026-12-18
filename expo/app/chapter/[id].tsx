import { Stack, useLocalSearchParams } from "expo-router";
import { SectionList, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ArticleRow, ArticleSeparator } from "@/components/app/ArticleRow";
import { pageOptions } from "@/components/app/stack";
import { readable } from "@/lib/layout";
import { useLibrary } from "@/lib/library";
import { progress } from "@/lib/reading";
import { type ArticleGroup, chapterGroups, getChapter, keyArticles, roman } from "@/lib/regulation";
import { fonts, useThemeColors } from "@/lib/theme";

export default function ChapterScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { library } = useLibrary();
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();

  const chapter = id === "key" ? undefined : getChapter(Number(id));
  const groups: ArticleGroup[] = id === "key" ? [{ title: "", data: keyArticles }] : chapter ? chapterGroups(chapter.n) : [];
  const barTitle = id === "key" ? "Key provisions" : chapter ? `Chapter ${roman(chapter.n)}` : "Chapter";
  const heading = id === "key" ? "Key provisions" : (chapter?.title ?? "This chapter is not in the Regulation");
  const { done, total } = progress(
    library,
    groups.flatMap((g) => g.data.map((a) => a.n)),
  );

  return (
    <>
      <Stack.Screen options={pageOptions(barTitle, colors)} />
      <SectionList
        className="flex-1 bg-background"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ ...readable, paddingTop: 8, paddingBottom: insets.bottom + 32 }}
        sections={groups}
        keyExtractor={(article) => String(article.n)}
        stickySectionHeadersEnabled={false}
        ItemSeparatorComponent={ArticleSeparator}
        ListHeaderComponent={
          <View className="px-margin pb-item">
            <Text accessibilityRole="header" style={{ fontFamily: fonts.display }} className="text-[28px] leading-[34px] text-foreground">
              {heading}
            </Text>
            {total > 0 ? (
              <Text style={{ fontVariant: ["tabular-nums"] }} className="mt-stack text-[15px] leading-[20px] text-muted-foreground">
                {done} of {total} read
              </Text>
            ) : null}
          </View>
        }
        renderSectionHeader={({ section }) =>
          section.title ? (
            <Text accessibilityRole="header" className="bg-background px-margin pb-stack pt-group text-[13px] leading-[18px] text-muted-foreground">
              {section.title}
            </Text>
          ) : null
        }
        renderItem={({ item }) => <ArticleRow article={item} />}
      />
    </>
  );
}
