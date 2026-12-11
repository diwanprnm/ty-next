import type { MetadataRoute } from "next";

/**
 * Rendered by Next, so the install prompts and the share sheet get a real
 * manifest without running sharp at build time.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "TY.Next",
    short_name: "TY.Next",
    description: "Personal job-application tracker",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#eef2f8",
    theme_color: "#0b7569",
    orientation: "portrait",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      {
        src: "/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    // Android Chrome: the app appears in the share sheet, and the shared link
    // lands as ?url= on /capture. Safari ignores this, so iOS keeps manual
    // paste.
    share_target: {
      action: "/capture",
      method: "GET",
      params: { title: "title", text: "text", url: "url" },
    },
  };
}
