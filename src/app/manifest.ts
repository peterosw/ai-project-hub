import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Simple Budget Tracker",
    short_name: "Budget",
    description:
      "Personal budget tracker with daily, weekly, and monthly targets.",
    start_url: "/",
    display: "standalone",
    background_color: "#fafaf9",
    theme_color: "#5b5bd6",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
