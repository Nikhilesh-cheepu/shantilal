import type { MetadataRoute } from "next";
import { site } from "@/config/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.title,
    short_name: "Shantilal Hospital",
    description: site.description,
    start_url: "/",
    display: "standalone",
    background_color: "#F3F1EA",
    theme_color: "#0A0D14",
    icons: [{ src: "/images/hospital-3d.png", sizes: "1024x1024", type: "image/png" }],
  };
}
