export {
  TAB_ACTION_ROUTE,
  TabActionPlaceholder,
  type TabAction,
} from "./tab-action-shared";

/** On iPhone the action is the tab bar's detached slot (see `tabActionTrigger`), so no floating button. */
export function TabActionFab(_props: {
  action: import("./tab-action-shared").TabAction;
}) {
  return null;
}
