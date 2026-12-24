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
  DarkBackground = "#060a13",
  LightBackground = "#f3f3f3",
  ModalDarkBackground = "#181c20",
  SelectedGreen = "#133914",
  ModalLightBackground = "#f3f5f6",
  CheckboxGreen = "#b7f1b9",
  TransparantDarkOrange = "rgba(162, 94, 23, 0.5)",
  TransparantLightOrange = "rgba(162, 94, 23, 0.35)",
  DarkmodeRed = "#d76e72",
  LightmodeRed = "#dd4345",
  SelectedBackground = "#133914",
  LightOrange = "#ff9f40",
  Gold = "#D4af37",
  Silver = "#C0c0c0",
  Bronze = "#Cd7f32",
  ErrorRedBorder = "#ff3333",
  ErrorRedMessage = "#ff2a27",
  DarkmodeGreen = "#a1cea1",
  LightModeGreen = "#3fb911",
  Blue = "#00b9e4",
  DarkOrange = "#C26C0F",
  DarkTabBackground = "#1e1f23",
  LightTabBackground = "#e1e0dc",
  DarkTabTriggerBackground = "#39393b",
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
    confirm?: Colors;
    dismiss?: Colors;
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
