import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Логистика AI",
    short_name: "Логистика AI",
    description: "AI-диспетчер для малотоннажных перевозок",
    start_url: "/",
    display: "standalone",
    background_color: "#f4f5ef",
    theme_color: "#121a16",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
