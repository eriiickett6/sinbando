import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return { name: SITE.nombre, short_name: SITE.nombre, description: SITE.descripcion, lang: "es", start_url: "/", display: "standalone", background_color: "#ffffff", theme_color: "#0e1a2c", icons: [{ src: "/icon", sizes: "192x192", type: "image/png" }, { src: "/apple-icon", sizes: "180x180", type: "image/png" }] };
}
