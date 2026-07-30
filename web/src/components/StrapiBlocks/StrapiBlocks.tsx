"use client";

import {
  RenderStrapiBlocks,
  type StrapiBlocksJson,
} from "@/lib/strapi/render-blocks";
import "./StrapiBlocks.scss";

type Props = {
  content: StrapiBlocksJson;
  className?: string;
  allowRawHtml?: boolean;
};

export function StrapiBlocks({ content, className, allowRawHtml }: Props) {
  if (!content || !Array.isArray(content) || content.length === 0) {
    return null;
  }

  return (
    <div
      className={
        className ??
        "prose prose-zinc max-w-3xl dark:prose-invert prose-headings:scroll-mt-20 prose-ul:list-disc prose-ol:list-decimal prose-a:text-[var(--brand-primary-500)]"
      }
    >
      <RenderStrapiBlocks content={content} allowRawHtml={allowRawHtml} />
    </div>
  );
}
