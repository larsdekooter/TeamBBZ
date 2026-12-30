import { SwitchColors } from "@expo/ui/jetpack-compose";
import { ButtonRole } from "@expo/ui/swift-ui";

export enum SwimrakingEventId {
  "25m vrije slag" = 47,
  "50m vrije slag" = 1,
  "100m vrije slag" = 2,
  "200m vrije slag" = 3,
  "400m vrije slag" = 5,
  "800m vrije slag" = 6,
  "1500m vrije slag" = 8,
  "2000m vrije slag" = 66,
  "25m rugslag" = 48,
  "50m rugslag" = 9,
  "100m rugslag" = 10,
  "200m rugslag" = 11,
  "25m schoolslag" = 49,
  "50m schoolslag" = 12,
  "100m schoolslag" = 13,
  "200m schoolslag" = 14,
  "25m vlinderslag" = 50,
  "50m vlinderslag" = 15,
  "100m vlinderslag" = 16,
  "200m vlinderslag" = 17,
  "100m wisselslag" = 20,
  "200m wisselslag" = 18,
  "400m wisselslag" = 19,
  "100m vrije slag split" = 58,
  "50m schoolslag split" = 62,
  "100m schoolslag split" = 63,
  "50m vlinderslag split" = 64,
  "None" = 0,
}

export enum Strokes {
  "vlinderslag" = 0,
  "rugslag" = 1,
  "schoolslag" = 2,
  "vrije slag" = 3,
  "wisselslag" = 4,
}

export enum Colors {
  Orange = "#ef8b22",
  SelectedGreen = "#133914",
  CheckboxGreen = "#b7f1b9",
  SelectedBackground = "#133914",
  LightOrange = "#ff9f40",
  Gold = "#D4af37",
  Silver = "#C0c0c0",
  Bronze = "#Cd7f32",
  ErrorRedBorder = "#ff3333",
  ErrorRedMessage = "#ff2a27",
  Blue = "#00b9e4",
  DarkOrange = "#C26C0F",
}

export enum DarkModeColors {
  Background = "#060a13",
  ModalBackground = "#181c20",
  TransparantOrange = "rgba(162, 94, 23, 0.5)",
  Red = "#d76e72",
  Green = "#a1cea1",
  TabBackground = "rgba(30, 31, 35, 0.8)",
  SelectedTabTriggerBackground = "rgba(57, 57, 59,0.8)",
}

export enum LightModeColors {
  Background = "#f3f3f3",
  ModalBackground = "#f3f5f6",
  TransparantOrange = "rgba(162, 94, 23, 0.35)",
  Red = "#dd4345",
  Green = "#3fb911",
  TabBackground = "rgb(225, 224, 220, .8)",
  SelectedTabTriggerBackground = "rgb(243, 243, 243, .8)",
}

export interface Profile {
  id: number;
  username: string;
  email: string;
  birthdate: string;
  club: string;
  country: string;
  devMode?: number;
  autoSaveTimes?: number;
  sortLastName?: 1 | 0;
  ratelimitWait?: number;
}

export interface Settings {
  id: number;
  darkMode: 0 | 1;
}

export interface Time {
  id: number;
  event: string;
  time: string;
  poolSize: string;
  points: number;
  swimmer: string;
  date?: string;
  meet?: string;
  location?: string;
  isSplit: 1 | 0;
}

export enum AutoSaveTime {
  "Never" = 0,
  "Update" = 1,
  "Always" = 2,
}

export interface SwitchProps {
  /**
   * Value on android, isOn on ios
   */
  value: boolean;
  /**
   * The listener of the state change
   */
  onCheckedChange?: (value: boolean) => void;
  /**
   * Android colors
   */
  colors?: SwitchColors;
}

export interface BaseDialogProps {
  title: string;
  dismissMessage: string;
  visible?: boolean;
  onClose: () => void;
  text: string;
  /** Android only */
  colors?: {
    confirm?: Colors | DarkModeColors | LightModeColors;
    dismiss?: Colors | DarkModeColors | LightModeColors;
  };
  /** iOS only */
  roles?: {
    confirm?: ButtonRole;
    dismiss?: ButtonRole;
  };
}

type ConfirmActionProps =
  | {
      onConfirm: () => void;
      confirmMessage: string;
    }
  | {
      onConfirm?: undefined;
      confirmMessage?: never;
    };

export type DialogProps = BaseDialogProps & ConfirmActionProps;
