import { Link } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, Text, View } from "react-native";

import { useLibrary } from "@/lib/library";
import type { Article } from "@/lib/regulation";
import { symbolProps } from "@/lib/symbols";
import { fonts, useThemeColors } from "@/lib/theme";

/** Width of the margin the article numbers sit in, as a statute sets them. */
export const NUMBER_COLUMN = 48;

/** One article, led by its number in the margin; a tick once it has been read to the end. */
export function ArticleRow({ article, snippet }: { article: Article; snippet?: string }) {
  const { library } = useLibrary();
  const colors = useThemeColors();
  const read = library.read.includes(article.n);
  return (
    <Link href={{ pathname: "/article/[n]", params: { n: String(article.n) } }} asChild>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`Article ${article.n}, ${article.title}${read ? ", read" : ""}`}
        className="min-h-[56px] flex-row items-start px-margin py-item active:bg-secondary"
      >
        <Text
          style={{ width: NUMBER_COLUMN, fontFamily: fonts.display, fontVariant: ["tabular-nums"] }}
          className="text-[17px] leading-[24px] text-primary"
        >
          {article.n}
        </Text>
        <View className="flex-1 gap-inline">
          <Text className="text-[17px] leading-[24px] text-foreground">{article.title}</Text>
          {snippet ? (
            <Text numberOfLines={3} className="text-[15px] leading-[21px] text-muted-foreground">
              {snippet}
            </Text>
          ) : null}
        </View>
        {read ? (
          <View className="ml-item h-[24px] justify-center">
            <SymbolView {...symbolProps("checkmark.circle.fill")} size={20} tintColor={colors.primary} />
          </View>
        ) : null}
      </Pressable>
    </Link>
  );
}

/** The hairline between two article rows, from the text edge to the trailing edge. */
export function ArticleSeparator() {
  return <View style={{ marginLeft: 20 + NUMBER_COLUMN }} className="h-hairline bg-border" />;
}
