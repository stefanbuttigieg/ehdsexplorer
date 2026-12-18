import { useMemo, useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Text, View } from "react-native";

import { ArticleRow, ArticleSeparator } from "@/components/app/ArticleRow";
import { Input } from "@/components/ui/Input";
import { readable } from "@/lib/layout";
import { searchArticles } from "@/lib/regulation";
import { useTabInsets } from "@/lib/tab-insets";
import { fonts } from "@/lib/theme";

export default function SearchScreen() {
  const insets = useTabInsets();
  const [query, setQuery] = useState("");
  const hits = useMemo(() => searchArticles(query), [query]);
  const asked = query.trim().length > 0;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <FlatList
        className="flex-1 bg-background"
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ ...readable, paddingTop: insets.top + 16, paddingBottom: insets.bottom + 32 }}
        data={hits}
        keyExtractor={(hit) => String(hit.article.n)}
        ItemSeparatorComponent={ArticleSeparator}
        ListHeaderComponent={
          <View className="mb-item px-margin">
            <Text accessibilityRole="header" style={{ fontFamily: fonts.display }} className="text-[34px] leading-[41px] text-foreground">
              Search
            </Text>
            <Input
              className="mt-item min-h-[48px] text-[17px]"
              accessibilityLabel="Search the Regulation"
              placeholder="Article number, title or wording"
              value={query}
              onChangeText={setQuery}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="search"
              clearButtonMode="while-editing"
            />
          </View>
        }
        ListEmptyComponent={
          <Text className="px-margin text-[15px] leading-[21px] text-muted-foreground">
            {asked
              ? `Nothing in the 105 articles matches “${query.trim()}”. Try a different word, or an article number.`
              : "Type 33 to open Article 33, or a word such as “portability” to find where the Regulation uses it."}
          </Text>
        }
        renderItem={({ item }) => <ArticleRow article={item.article} snippet={item.snippet} />}
      />
    </KeyboardAvoidingView>
  );
}
