// Globals React Native sets up at launch that its types leave out. Only the native type check reads this file.
declare const performance: { now(): number };
declare function queueMicrotask(callback: () => void): void;
