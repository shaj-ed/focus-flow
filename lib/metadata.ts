import type { Metadata } from "next";

import { site, type MarketingRoute } from "./site";

type PageMetadataArgs = {
  title: Metadata["title"];
  description: string;
  /** Route used for the canonical URL and the social `og:url`. */
  path: MarketingRoute;
};

/**
 * The metadata every route needs in one place: title, description, canonical
 * URL, and the social fields a new page would otherwise forget. No Open Graph
 * image ships until one is approved, so the card stays `summary`.
 */
export function pageMetadata({
  title,
  description,
  path,
}: PageMetadataArgs): Metadata {
  const socialTitle = typeof title === "string" ? title : site.title;

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      title: socialTitle,
      description,
      url: path,
      siteName: site.name,
      locale: "en_US",
    },
    twitter: {
      card: "summary",
      title: socialTitle,
      description,
    },
  };
}
