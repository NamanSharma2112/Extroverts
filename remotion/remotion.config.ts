import { existsSync } from "node:fs";
import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);

// This container has no system Chrome. Remotion drives the browser over the
// old headless protocol, which the full Chromium binary no longer supports, so
// point it at Playwright's bundled chrome-headless-shell instead.
const headlessShell = "/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell";
if (existsSync(headlessShell)) {
  Config.setBrowserExecutable(headlessShell);
}
