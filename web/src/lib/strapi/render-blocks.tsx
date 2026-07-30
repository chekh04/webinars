"use client";

import Link from "next/link";
import type { ReactNode } from "react";

const strapiPublic =
  process.env.NEXT_PUBLIC_STRAPI_URL?.replace(/\/$/, "") ?? "";

export type StrapiBlocksJson = Record<string, unknown>[] | null | undefined;

type BlockNode = Record<string, unknown>;

function replaceLineBreaks(text: string): ReactNode {
  const parts = text.split(/\r?\n|\r/g);
  return (
    <>
      {parts.map((part, idx) => (
        <span key={idx}>
          {idx > 0 ? <br /> : null}
          {part}
        </span>
      ))}
    </>
  );
}

function TextInline(node: BlockNode): ReactNode {
  const text = typeof node.text === "string" ? node.text : "";
  const { bold, italic, underline, strikethrough, code } = node;
  const base = replaceLineBreaks(text);
  const wrap = (inner: ReactNode): ReactNode => {
    let out = inner;
    if (code) {
      out = <code className="rounded bg-zinc-200 px-1 dark:bg-zinc-800">{out}</code>;
    }
    if (strikethrough) out = <del>{out}</del>;
    if (underline) out = <u>{out}</u>;
    if (italic) out = <em>{out}</em>;
    if (bold) out = <strong>{out}</strong>;
    return out;
  };
  return <>{wrap(base)}</>;
}

function LinkOrA({
  url,
  children,
}: {
  url: string;
  children: ReactNode;
}) {
  const external = /^https?:\/\//i.test(url);
  if (external) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="underline text-[var(--brand-primary-500)]"
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={url} className="underline text-[var(--brand-primary-500)]">
      {children}
    </Link>
  );
}

function renderInlineOnly(children: unknown): ReactNode {
  if (!Array.isArray(children)) return null;
  return children.map((child, i) => {
    if (!child || typeof child !== "object") return null;
    const c = child as BlockNode;
    if (c.type === "text") {
      return <span key={i}>{TextInline(c)}</span>;
    }
    if (c.type === "link" && typeof c.url === "string") {
      return (
        <LinkOrA key={i} url={c.url}>
          {renderInlineOnly(c.children)}
        </LinkOrA>
      );
    }
    return null;
  });
}

function renderInlineOrBlock(
  child: unknown,
  key: number,
  allowRawHtml: boolean,
): ReactNode {
  if (!child || typeof child !== "object") return null;
  const c = child as BlockNode;
  if (c.type === "text") {
    return <span key={key}>{TextInline(c)}</span>;
  }
  if (c.type === "link" && typeof c.url === "string") {
    return (
      <LinkOrA key={key} url={c.url}>
        {renderInlineOnly(c.children)}
      </LinkOrA>
    );
  }
  return <Block key={key} node={c} allowRawHtml={allowRawHtml} />;
}

function renderMixedChildren(children: unknown, allowRawHtml: boolean): ReactNode {
  if (!Array.isArray(children)) return null;
  return children.map((child, i) => renderInlineOrBlock(child, i, allowRawHtml));
}

function codePlainText(children: unknown): string {
  if (!Array.isArray(children)) return "";
  const parts: string[] = [];
  const walk = (nodes: unknown[]) => {
    for (const n of nodes) {
      if (!n || typeof n !== "object") continue;
      const o = n as BlockNode;
      if (o.type === "text" && typeof o.text === "string") {
        parts.push(o.text);
      }
      if (Array.isArray(o.children)) {
        walk(o.children as unknown[]);
      }
    }
  };
  walk(children);
  return parts.join("");
}

function resolveMediaUrls(html: string): string {
  if (!strapiPublic) return html;
  return html.replace(
    /(src|srcset|href)=("|')(\/uploads\/[^"']*)\2/gi,
    (_match, attr, quote, path) => `${attr}=${quote}${strapiPublic}${path}${quote}`,
  );
}

function Block({
  node,
  allowRawHtml,
}: {
  node: BlockNode;
  allowRawHtml: boolean;
}): ReactNode {
  const { type, children, ...rest } = node;

  if (type === "paragraph") {
    const ch = children as unknown[] | undefined;
    if (
      Array.isArray(ch) &&
      ch.length === 1 &&
      ch[0] &&
      typeof ch[0] === "object" &&
      (ch[0] as BlockNode).type === "text" &&
      ((ch[0] as BlockNode).text === "" || (ch[0] as BlockNode).text === undefined)
    ) {
      return <br />;
    }
    return (
      <p className="mb-4 leading-relaxed last:mb-0 text-[var(--gray-900)]">
        {renderMixedChildren(children, allowRawHtml)}
      </p>
    );
  }

  if (type === "heading") {
    const level =
      typeof rest.level === "number" && rest.level >= 1 && rest.level <= 6
        ? rest.level
        : 2;
    const Tag = `h${level}` as "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
    return (
      <Tag className="mb-3 mt-6 font-semibold first:mt-0 text-[var(--gray-900)]">
        {renderMixedChildren(children, allowRawHtml)}
      </Tag>
    );
  }

  if (type === "quote") {
    return (
      <blockquote className="mb-4 border-l-4 border-zinc-300 pl-4 italic text-[var(--gray-700)]">
        {renderMixedChildren(children, allowRawHtml)}
      </blockquote>
    );
  }

  if (type === "code") {
    const text = codePlainText(children);
    if (allowRawHtml) {
      return (
        <div
          className="strapi-raw-html"
          dangerouslySetInnerHTML={{ __html: resolveMediaUrls(text) }}
        />
      );
    }
    return (
      <pre className="mb-4 overflow-x-auto rounded-lg bg-zinc-100 p-4 text-sm dark:bg-zinc-900">
        <code>{text}</code>
      </pre>
    );
  }

  if (type === "list") {
    const format = rest.format === "ordered" ? "ordered" : "unordered";
    const ListTag = format === "ordered" ? "ol" : "ul";
    const listClass =
      format === "ordered"
        ? "mb-4 list-decimal space-y-1 pl-6 text-[var(--gray-900)]"
        : "mb-4 list-disc space-y-1 pl-6 text-[var(--gray-900)]";
    return (
      <ListTag className={listClass}>
        {Array.isArray(children)
          ? children.map((ch, i) => (
              <Block key={i} node={ch as BlockNode} allowRawHtml={allowRawHtml} />
            ))
          : null}
      </ListTag>
    );
  }

  if (type === "list-item") {
    return (
      <li className="leading-relaxed [&_ol]:mt-2 [&_ul]:mt-2 [&_p]:mb-0">
        {renderMixedChildren(children, allowRawHtml)}
      </li>
    );
  }

  if (type === "image" && rest.image && typeof rest.image === "object") {
    const img = rest.image as {
      url?: string;
      alternativeText?: string | null;
    };
    if (!img.url) return null;
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={img.url}
        alt={img.alternativeText ?? ""}
        className="mb-4 block mx-auto max-h-[480px] w-auto max-w-full rounded-lg object-contain"
      />
    );
  }

  return null;
}

export function RenderStrapiBlocks({
  content,
  allowRawHtml = false,
}: {
  content: StrapiBlocksJson;
  allowRawHtml?: boolean;
}) {
  if (!content || !Array.isArray(content) || content.length === 0) {
    return null;
  }
  return (
    <>
      {content.map((block, i) => {
        if (!block || typeof block !== "object") return null;
        return <Block key={i} node={block as BlockNode} allowRawHtml={allowRawHtml} />;
      })}
    </>
  );
}
