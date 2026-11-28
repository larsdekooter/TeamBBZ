import { Platform } from "react-native";
import AndroidDialog from "./Dialog.android";
import IOSDialog from "./Dialog.ios";

const Dialog = Platform.select({
  ios: IOSDialog,
  android: AndroidDialog,
  default: AndroidDialog,
});

export default Dialog;
