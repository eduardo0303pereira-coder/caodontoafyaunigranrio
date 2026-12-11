export function seo(title: string, description: string) {
  const full = `${title} · CA Odontologia AFYA UNIGRANRIO`;
  const previewImage = "https://caodontoafyaunigranrio.lovable.app/favicon.png";

  return {
    meta: [
      { title: full },
      { name: "description", content: description },
      { property: "og:title", content: full },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:image", content: previewImage },
      { property: "og:image:alt", content: "Logo do Centro Acadêmico de Odontologia ELO · AFYA UNIGRANRIO" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: full },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: previewImage },
    ],
  };
}
