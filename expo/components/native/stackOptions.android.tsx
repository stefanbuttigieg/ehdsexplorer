import type { NativeStackNavigationOptions } from "expo-router/native-stack";

import { MaterialHeader } from "./MaterialHeader";

export const platformStackOptions: NativeStackNavigationOptions = {
  header: (props) => <MaterialHeader {...props} />,
};
