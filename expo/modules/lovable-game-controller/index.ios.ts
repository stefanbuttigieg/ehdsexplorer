/**
 * Apple's on-screen game controller (GCVirtualController) for a game drawn in React Native.
 *
 *   const { available } = useVirtualController(["leftThumbstick", "buttonA"]);
 *   const padId = getPadId();
 *   useFrameCallback(() => { const s = readPad(padId); move(s[PAD.leftX], s[PAD.leftY]); });
 *   {!available && <OwnTouchControls />}
 *
 * Both clusters draw only in landscape. Without the native module (Android, web, a shell without it)
 * `available` is false and the game draws its own touch controls.
 */
import { installOnUIRuntime, requireNativeView, requireOptionalNativeModule } from "expo";
import { useEffect, useState, type ComponentType } from "react";
import type { ViewProps } from "react-native";
import { getUIRuntimeHolder } from "react-native-worklets";

import { PAD, SOURCES } from "./types";
import type { Availability, ButtonEvent, ButtonName, ControllerInfo, PadElement, PadSource, StickEvent } from "./types";

export { BUTTONS, PAD } from "./types";
export type {
  Availability,
  ButtonEvent,
  ButtonName,
  ControllerInfo,
  PadElement,
  PadSource,
  StickEvent,
  StickName,
} from "./types";

type PadObject = { read(): number[]; __expo_shared_object_id__: number };
type NativeModule = {
  getAvailability(): Availability;
  connect(options: { elements: PadElement[]; hapticButtons: ButtonName[] }): Promise<void>;
  setPhysicalTakesOver(on: boolean): Promise<void>;
  describeControllers(): ControllerInfo[];
  disconnect(): void;
  getActiveSource(): PadSource;
  now(): number;
  getPad(): PadObject;
  addListener(event: "onStick", listener: (event: StickEvent) => void): { remove(): void };
  addListener(event: "onButton", listener: (event: ButtonEvent) => void): { remove(): void };
  addListener(event: "onControllerChange", listener: (event: { source: PadSource }) => void): { remove(): void };
};

const native = requireOptionalNativeModule<NativeModule>("LovableGameController");

// Held for the app's lifetime: the UI runtime resolves the native pad by this object's id.
let pad: PadObject | null = null;

/** Prepares the pad for UI-thread reads and returns its id; pass the id to `readPad` inside a worklet. */
export function getPadId(): number {
  if (!native) return 0;
  if (!pad) {
    installOnUIRuntime(getUIRuntimeHolder());
    pad = native.getPad();
  }
  return pad.__expo_shared_object_id__;
}

/** Synchronous read of the live controller state; call it from `useFrameCallback`. Returns [] without the native module. */
export function readPad(padId: number): number[] {
  "worklet";
  if (!padId) return [];
  const g = globalThis as any;
  if (g.__lovablePadId !== padId) {
    g.__lovablePad = g.expo.SharedObject.__resolveInWorklet(padId);
    g.__lovablePadId = padId;
  }
  return g.__lovablePad.read();
}

export function padSource(snapshot: number[]): PadSource {
  "worklet";
  return SOURCES[snapshot[PAD.source] ?? 0] ?? "none";
}

export const GameController = {
  isLinked: native != null,
  getAvailability: (): Availability =>
    native?.getAvailability() ?? { virtual: false, touch: false, physicalConnected: false },
  getActiveSource: (): PadSource => native?.getActiveSource() ?? "none",
  describeControllers: (): ControllerInfo[] => native?.describeControllers() ?? [],
  /** On by default: a real controller hides the on-screen one, as Apple recommends. */
  setPhysicalTakesOver: (on: boolean) => native?.setPhysicalTakesOver(on),
  /** Native clock in seconds, the one event `t` values use. */
  now: () => native?.now() ?? performance.now() / 1000,
  onStick: (listener: (event: StickEvent) => void) => native?.addListener("onStick", listener),
  onButton: (listener: (event: ButtonEvent) => void) => native?.addListener("onButton", listener),
  onControllerChange: (listener: (event: { source: PadSource }) => void) =>
    native?.addListener("onControllerChange", listener),
};

/**
 * Shows Apple's virtual game controller (GCVirtualController) while mounted and enabled.
 * A real controller that connects takes over and the on-screen one steps aside.
 */
export function useVirtualController(
  elements: PadElement[],
  { enabled = true, hapticButtons = [] }: { enabled?: boolean; hapticButtons?: ButtonName[] } = {},
): { available: boolean; source: PadSource; error: string | null } {
  const [source, setSource] = useState<PadSource>("none");
  const [error, setError] = useState<string | null>(null);
  const elementKey = elements.join(",");
  const hapticKey = hapticButtons.join(",");

  useEffect(() => {
    const subscription = GameController.onControllerChange((event) => setSource(event.source));
    setSource(GameController.getActiveSource());
    return () => subscription?.remove();
  }, []);

  useEffect(() => {
    if (!native || !enabled) return;
    let live = true;
    native
      .connect({
        elements: elementKey.split(",") as PadElement[],
        hapticButtons: hapticKey ? (hapticKey.split(",") as ButtonName[]) : [],
      })
      .then(() => live && setError(null))
      .catch((reason: unknown) => live && setError(String(reason)));
    return () => {
      live = false;
      native.disconnect();
    };
  }, [enabled, elementKey, hapticKey]);

  return { available: native != null, source, error };
}

type TouchControlsProps = ViewProps & { elements: PadElement[]; hapticButtons?: ButtonName[] };

/** Apple's Touch Controller (iOS 26+) as a transparent overlay; lay it over the game with absoluteFill. */
export const TouchControls: ComponentType<TouchControlsProps> | null = native
  ? requireNativeView<TouchControlsProps>("LovableGameController")
  : null;
