import { machineTranslate } from "@/lib/tolgee/mt";
import type { WebinarEntity } from "./types";
import type { StrapiBlocksJson } from "./render-blocks";

async function str(text: string, locale: string): Promise<string> {
  return (await machineTranslate(text, locale)) ?? text;
}

async function optStr(
  text: string | null | undefined,
  locale: string,
): Promise<string | null | undefined> {
  if (!text) return text;
  return (await machineTranslate(text, locale)) ?? text;
}

type BlockNode = Record<string, unknown>;

async function walkNode(node: BlockNode, locale: string): Promise<BlockNode> {
  const out: BlockNode = { ...node };

  if (node.type === "text" && typeof node.text === "string" && node.text.trim()) {
    out.text = (await machineTranslate(node.text, locale)) ?? node.text;
  }

  if (Array.isArray(node.children)) {
    out.children = await Promise.all(
      (node.children as BlockNode[]).map((child) => walkNode(child, locale)),
    );
  }

  return out;
}

async function blocks(
  content: StrapiBlocksJson,
  locale: string,
): Promise<StrapiBlocksJson> {
  if (!content || !Array.isArray(content)) return content;
  return Promise.all(content.map((block) => walkNode(block, locale)));
}

export async function translateWebinar(
  w: WebinarEntity,
  targetStrapiLocale: string,
): Promise<WebinarEntity> {
  const [title, excerpt, speakerTitle, seoTitle, seoDescription, description] = await Promise.all([
    str(w.title, targetStrapiLocale),
    optStr(w.excerpt, targetStrapiLocale),
    optStr(w.speakerTitle, targetStrapiLocale),
    optStr(w.seoTitle, targetStrapiLocale),
    optStr(w.seoDescription, targetStrapiLocale),
    blocks(w.description, targetStrapiLocale),
  ]);

  return {
    ...w,
    title,
    excerpt,
    speakerTitle,
    seoTitle,
    seoDescription,
    description,
  };
}
