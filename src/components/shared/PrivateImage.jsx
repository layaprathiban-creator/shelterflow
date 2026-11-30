import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";

// Photos are stored privately as a file reference (not a URL). Each view requests a short-lived signed link.
// Older records that still hold a normal https link are shown as-is.
const isLegacy = (ref) => /^https?:\/\//i.test(ref || "");

export function useSignedUrl(ref) {
  const { data } = useQuery({
    queryKey: ["signed-photo", ref],
    enabled: !!ref && !isLegacy(ref),
    staleTime: 50 * 60 * 1000,
    queryFn: async () => (await base44.integrations.Core.CreateFileSignedUrl({ file_uri: ref, expires_in: 3600 })).signed_url,
  });
  return isLegacy(ref) ? ref : data;
}

export default function PrivateImage({ src, alt, className, link = false, title }) {
  const url = useSignedUrl(src);
  if (!url) return <div className={`${className} bg-muted animate-pulse`} />;
  const img = <Image src={url} alt={alt} className={className} />;
  return link ? <a href={url} target="_blank" rel="noreferrer" title={title}>{img}</a> : img;
}