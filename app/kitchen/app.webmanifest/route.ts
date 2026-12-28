export const dynamic = "force-static";
export function GET() {
  return Response.json({
    name: "Ember Kitchen Staff", short_name: "Ember Kitchen",
    id: "/kitchen", start_url: "/kitchen", scope: "/kitchen/",
    display: "standalone", background_color: "#201510", theme_color: "#201510",
    icons: [
      { src: "/kitchen/icon?size=192", sizes: "192x192", type: "image/png" },
      { src: "/kitchen/icon?size=512", sizes: "512x512", type: "image/png" }
    ]
  }, { headers: { "Content-Type": "application/manifest+json" } });
}
