import { Link } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, ScrollView, Text, View } from "react-native";

import { useNow } from "@/components/native";
import { DisplayText } from "@/components/ui/DisplayText";
import { dayCount, daysUntil, formatDate, milestones, nextMilestone } from "@/lib/dates";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { useTabInsets } from "@/lib/tab-insets";
import { fonts, useThemeColors } from "@/lib/theme";

const YEAR_COLUMN = 76;

export default function DatesScreen() {
  const insets = useTabInsets();
  const colors = useThemeColors();
  const now = useNow("minute");
  const upcoming = nextMilestone(now);
  const days = upcoming ? daysUntil(upcoming.date, now) : 0;

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 32 }}
    >
      <View style={readable} className="px-margin">
        <Text accessibilityRole="header" style={{ fontFamily: fonts.display }} className="text-[34px] leading-[41px] text-foreground">
          Dates
        </Text>

        {upcoming ? (
          <View
            accessible
            accessibilityLabel={`${days === 0 ? "Today" : dayCount(days)} until ${formatDate(upcoming.date)}: ${upcoming.title}`}
            className="mt-group"
          >
            {days === 0 ? (
              <DisplayText size={96} family={fonts.display} letterSpacing={-3} fit style={{ color: colors.primary, lineHeight: 112 }}>
                Today
              </DisplayText>
            ) : (
              <View className="flex-row items-baseline gap-stack">
                <Text
                  style={{ fontFamily: fonts.display, fontVariant: ["tabular-nums"], letterSpacing: -4 }}
                  className="text-[112px] leading-[130px] text-primary"
                >
                  {days.toLocaleString("en-GB")}
                </Text>
                <Text style={{ fontFamily: fonts.heading }} className="text-[22px] leading-[28px] text-primary">
                  {days === 1 ? "day" : "days"}
                </Text>
              </View>
            )}
            <Text className="text-[17px] leading-[24px] text-foreground">{upcoming.title}</Text>
            <Text className="mt-inline text-[15px] leading-[20px] text-muted-foreground">{formatDate(upcoming.date)}</Text>
          </View>
        ) : (
          <Text className="mt-group text-[17px] leading-[24px] text-foreground">
            Every date of application in Article 105 has passed.
          </Text>
        )}
      </View>

      <View style={readable} className="mt-pause">
        {milestones.map((milestone, i) => {
          const left = daysUntil(milestone.date, now);
          const passed = left < 0;
          const isNext = milestone === upcoming;
          return (
            <View key={milestone.date.join("-")}>
              {i > 0 ? <View style={{ marginLeft: 20 + YEAR_COLUMN }} className="h-hairline bg-border" /> : null}
              <View
                accessible
                accessibilityLabel={`${formatDate(milestone.date)}, ${milestone.title}${passed ? ", passed" : `, in ${dayCount(left)}`}. ${milestone.detail}`}
                className="flex-row px-margin py-inset"
              >
                <View style={{ width: YEAR_COLUMN }}>
                  <Text
                    style={{ fontFamily: fonts.display, fontVariant: ["tabular-nums"] }}
                    className={`text-[22px] leading-[28px] ${isNext ? "text-primary" : passed ? "text-muted-foreground" : "text-foreground"}`}
                  >
                    {milestone.date[0]}
                  </Text>
                  <Text className="text-[13px] leading-[18px] text-muted-foreground">26 March</Text>
                </View>
                <View className="flex-1 gap-inline">
                  <View className="flex-row items-start gap-stack">
                    <Text className="flex-1 text-[17px] leading-[24px] text-foreground">{milestone.title}</Text>
                    {passed ? (
                      <View className="h-[24px] justify-center">
                        <SymbolView {...symbolProps("checkmark.circle.fill")} size={20} tintColor={colors.mutedForeground} />
                      </View>
                    ) : null}
                  </View>
                  <Text className="text-[15px] leading-[21px] text-muted-foreground">{milestone.detail}</Text>
                  {!passed && !isNext ? (
                    <Text style={{ fontVariant: ["tabular-nums"] }} className="text-[13px] leading-[18px] text-muted-foreground">
                      In {dayCount(left)}
                    </Text>
                  ) : null}
                </View>
              </View>
            </View>
          );
        })}

        <View style={{ marginLeft: 20 + YEAR_COLUMN }} className="h-hairline bg-border" />
        <Link href={{ pathname: "/article/[n]", params: { n: "105" } }} asChild>
          <Pressable accessibilityRole="link" className="min-h-[52px] flex-row items-center px-margin active:bg-secondary">
            <Text className="flex-1 text-[17px] leading-[24px] text-primary">Read Article 105 in full</Text>
            <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={colors.mutedForeground} />
          </Pressable>
        </Link>
      </View>
    </ScrollView>
  );
}
