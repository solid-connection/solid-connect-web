import sitePreset from "@solid-connect/config/tailwind/site-preset";
import type { Config } from "tailwindcss";

export default {
  presets: [sitePreset],
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}", "../../packages/ui/src/**/*.{js,ts,jsx,tsx,mdx}"],
} satisfies Config;
