/**
 * components/dashboard/shared/pagedList.tsx
 * The scrolling list every owner list screen shares: a header above the
 * rows, pull to refresh, paging in as you scroll, a spinner while loading, an
 * empty message, and the bottom padding that clears the floating tab bar.
 * It takes the pieces of a TanStack infinite query, so a screen is just its
 * header, its row and its empty text:
 *
 *   <PagedList
 *     query={query}                       the infinite query's state
 *     items={data?.items ?? []}
 *     renderItem={(item) => <Row item={item} />}
 *     keyExtractor={(item) => item.id}
 *     header={<ScreenHeader … />}
 *     emptyMessage="No customers yet."
 *     errorMessage="We couldn't load your customers. Pull down to try again."
 *   />
 *
 * `empty` replaces the plain message with your own node (an icon and a link);
 * `footer` adds a node after the last row.
 */
import { TAB_BAR_CLEARANCE } from "@/components/navigation/tabbar";
import { Text } from "@/components/ui/text";
import { useTheme } from "@/theme";
import React from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type PagedQuery = {
  isPending: boolean;
  isError: boolean;
  isRefetching: boolean;
  isFetchingNextPage: boolean;
  hasNextPage: boolean;
  fetchNextPage: () => unknown;
  refetch: () => unknown;
};

export function PagedList<T>({
  query,
  items,
  renderItem,
  keyExtractor,
  header,
  emptyMessage,
  errorMessage,
  empty,
  footer,
}: {
  query: PagedQuery;
  items: T[];
  renderItem: (item: T) => React.ReactElement;
  keyExtractor: (item: T) => string;
  header?: React.ReactElement;
  emptyMessage: string;
  errorMessage: string;
  empty?: React.ReactElement;
  /** Shown after the last row (a summary, a second section). */
  footer?: React.ReactElement;
}) {
  const { theme, spacing } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={{
        padding: spacing.md,
        paddingBottom: insets.bottom + TAB_BAR_CLEARANCE,
        gap: spacing.sm,
        maxWidth: 720,
        width: "100%",
        alignSelf: "center",
      }}
      data={items}
      keyExtractor={keyExtractor}
      renderItem={({ item }) => renderItem(item)}
      ListHeaderComponent={
        header ? (
          <View >{header}</View>
        ) : undefined
      }
      keyboardShouldPersistTaps="handled"
      onEndReachedThreshold={0.4}
      onEndReached={() => {
        if (query.hasNextPage && !query.isFetchingNextPage) {
          void query.fetchNextPage();
        }
      }}
      refreshControl={
        <RefreshControl
          refreshing={query.isRefetching && !query.isFetchingNextPage}
          onRefresh={() => void query.refetch()}
          tintColor={theme.primary}
        />
      }
      ListEmptyComponent={
        query.isPending ? (
          <ActivityIndicator
            color={theme.primary}
            style={{ marginTop: spacing.xl }}
          />
        ) : query.isError ? (
          <Text dim style={{ textAlign: "center", marginTop: spacing.xl }}>
            {errorMessage}
          </Text>
        ) : (
          (empty ?? (
            <Text dim style={{ textAlign: "center", marginTop: spacing.xl }}>
              {emptyMessage}
            </Text>
          ))
        )
      }
      ListFooterComponent={
        <>
          {query.isFetchingNextPage ? (
            <ActivityIndicator
              color={theme.primary}
              style={{ marginVertical: spacing.md }}
            />
          ) : null}
          {footer}
        </>
      }
    />
  );
}
