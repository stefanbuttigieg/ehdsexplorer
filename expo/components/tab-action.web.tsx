export {
  TAB_ACTION_ROUTE,
  TabActionPlaceholder,
  type TabAction,
} from "./tab-action-shared";

/** In Quick view the action sits beside the floating tab bar (`FloatingTabBar` `action`), so no floating button. */
export function TabActionFab(_props: {
  action: import("./tab-action-shared").TabAction;
}) {
  return null;
}
