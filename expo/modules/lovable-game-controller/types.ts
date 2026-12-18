export type StickName = "leftThumbstick" | "rightThumbstick" | "directionPad";
export type ButtonName =
  | "buttonA"
  | "buttonB"
  | "buttonX"
  | "buttonY"
  | "leftShoulder"
  | "rightShoulder"
  | "leftTrigger"
  | "rightTrigger"
  | "buttonMenu"
  | "buttonOptions";
export type PadElement = StickName | ButtonName;
/** Which controller feeds the pad: Apple's virtual controller, Touch Controller, or a real one that took over. */
export type PadSource = "none" | "virtual" | "touch" | "physical";

/** Button order in a pad snapshot; matches the native side. */
export const BUTTONS: readonly ButtonName[] = [
  "buttonA",
  "buttonB",
  "buttonX",
  "buttonY",
  "leftShoulder",
  "rightShoulder",
  "leftTrigger",
  "rightTrigger",
  "buttonMenu",
  "buttonOptions",
];
export const SOURCES: readonly PadSource[] = ["none", "virtual", "touch", "physical"];

/** Indexes into `readPad()`. Sticks are -1…1 with y up; times are native seconds (`now()`). */
export const PAD = {
  leftX: 0,
  leftY: 1,
  rightX: 2,
  rightY: 3,
  dpadX: 4,
  dpadY: 5,
  heldMask: 6,
  /** Press counts start here, one per BUTTONS entry; a rising count is a press, even one shorter than a frame. */
  presses: 7,
  lastInputAt: 17,
  now: 18,
  source: 19,
  sequence: 20,
} as const;

export type StickEvent = { element: StickName; x: number; y: number; t: number };
export type ButtonEvent = { element: ButtonName; pressed: boolean; value: number; t: number };

export type Availability = { virtual: boolean; touch: boolean; touchReason?: string; physicalConnected: boolean };
export type ControllerInfo = {
  vendorName: string;
  productCategory: string;
  isAttachedToDevice: boolean;
  extendedGamepad: boolean;
  elements: string[];
};
