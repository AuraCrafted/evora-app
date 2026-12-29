import { beforeEach, describe, expect, it, vi } from "vitest";
import { initNativeChrome } from "./native";

const native = vi.hoisted(() => ({
  enabled: true,
  setStyle: vi.fn(),
  setOverlaysWebView: vi.fn(),
  hide: vi.fn(),
}));

vi.mock("@capacitor/core", () => ({
  Capacitor: { isNativePlatform: () => native.enabled },
}));
vi.mock("@capacitor/status-bar", () => ({
  StatusBar: { setStyle: native.setStyle, setOverlaysWebView: native.setOverlaysWebView },
  Style: { Light: "LIGHT" },
}));
vi.mock("@capacitor/splash-screen", () => ({ SplashScreen: { hide: native.hide } }));

beforeEach(() => {
  native.enabled = true;
  vi.clearAllMocks();
  native.setStyle.mockResolvedValue(undefined);
  native.setOverlaysWebView.mockResolvedValue(undefined);
  native.hide.mockResolvedValue(undefined);
});

describe("native chrome", () => {
  it("keeps the native status bar outside the app web view", async () => {
    await initNativeChrome();
    expect(native.setOverlaysWebView).toHaveBeenCalledExactlyOnceWith({ overlay: false });
    expect(native.hide).toHaveBeenCalledExactlyOnceWith({ fadeOutDuration: 250 });
  });

  it("does not call native chrome plugins in a web browser", async () => {
    native.enabled = false;
    await initNativeChrome();
    expect(native.setStyle).not.toHaveBeenCalled();
    expect(native.setOverlaysWebView).not.toHaveBeenCalled();
    expect(native.hide).not.toHaveBeenCalled();
  });
});