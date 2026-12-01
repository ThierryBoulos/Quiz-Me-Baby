/* The settings check (sim/settings-check.jsx): the window's own events, for real ("qmb:settings", which saveSettings
   sends and the sound listens to). Imported straight after sim/env.js, so the app's modules find it as they load. */
import { setMaxListeners } from "node:events";
{ const et = new EventTarget(); setMaxListeners(200, et); globalThis.addEventListener = et.addEventListener.bind(et); globalThis.removeEventListener = et.removeEventListener.bind(et); globalThis.dispatchEvent = et.dispatchEvent.bind(et); }
