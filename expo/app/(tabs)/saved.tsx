import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { FlatList, Pressable, Text, View } from "react-native";

import { ArticleRow, ArticleSeparator } from "@/components/app/ArticleRow";
import { useToast } from "@/components/ui/Toast";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { useLibrary } from "@/lib/library";
import { toggleSaved } from "@/lib/reading";
import { type Article, getArticle } from "@/lib/regulation";
import { symbolProps } from "@/lib/symbols";
import { useTabInsets } from "@/lib/tab-insets";
import { fonts, useThemeColors } from "@/lib/theme";

export default function SavedScreen() {
  const { library, update } = useLibrary();
  const insets = useTabInsets();
  const colors = useThemeColors();
  const router = useRouter();
  const toast = useToast();
  const saved = library.saved.map(getArticle).filter((a): a is Article => a !== undefined);

  const remove = (article: Article) => {
    tick();
    const before = library.saved;
    update((current) => toggleSaved(current, article.n));
    toast.show({
      message: `Article ${article.n} removed`,
      action: { label: "Undo", onPress: () => update((current) => ({ ...current, saved: before })) },
    });
  };

  return (
    <FlatList
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ ...readable, flexGrow: 1, paddingTop: insets.top + 16, paddingBottom: insets.bottom + 32 }}
      data={saved}
      keyExtractor={(article) => String(article.n)}
      ItemSeparatorComponent={ArticleSeparator}
      ListHeaderComponent={
        <Text
          accessibilityRole="header"
          style={{ fontFamily: fonts.display }}
          className="mb-item px-margin text-[34px] leading-[41px] text-foreground"
        >
          Saved
        </Text>
      }
      ListEmptyComponent={
        <View className="flex-1 items-center justify-center gap-stack px-margin pb-hero">
          <SymbolView {...symbolProps("bookmark")} size={40} tintColor={colors.mutedForeground} />
          <Text style={{ fontFamily: fonts.heading }} className="mt-stack text-center text-[22px] leading-[28px] text-foreground">
            Nothing saved yet
          </Text>
          <Text className="text-center text-[15px] leading-[21px] text-muted-foreground">
            Articles you save while reading are kept here on this phone.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.navigate("/")}
            className="mt-item min-h-[48px] items-center justify-center rounded-control bg-primary px-margin active:opacity-80"
          >
            <Text style={{ fontFamily: fonts.heading }} className="text-[17px] leading-[24px] text-primary-foreground">
              Browse the chapters
            </Text>
          </Pressable>
        </View>
      }
      renderItem={({ item }) => (
        <View className="flex-row items-start">
          <View className="flex-1">
            <ArticleRow article={item} />
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Remove Article ${item.n} from saved`}
            onPress={() => remove(item)}
            className="mr-stack min-h-[48px] min-w-[48px] items-center justify-center active:opacity-60"
          >
            <SymbolView {...symbolProps("bookmark.fill")} size={22} tintColor={colors.primary} />
          </Pressable>
        </View>
      )}
    />
  );
}
