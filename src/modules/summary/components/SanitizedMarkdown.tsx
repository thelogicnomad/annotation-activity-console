import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";

interface SanitizedMarkdownProps {
  content: string;
}

// Build strict custom sanitation schema based on rehype-sanitize's defaultSchema
const customSchema = {
  ...defaultSchema,
  // Filter out any dangerous tags
  tagNames: defaultSchema.tagNames?.filter(
    (tag) => !["script", "iframe", "object", "embed"].includes(tag)
  ),
  // Define permitted attributes per element, stripping event handlers like onerror
  attributes: {
    ...defaultSchema.attributes,
    "*": ["className", "align", "title"],
    a: ["href", "title", "target", "rel"],
    img: ["src", "alt", "title", "width", "height"],
    code: ["className"],
    span: ["className"],
  },
  // Limit URL schemes to prevent "javascript:" attacks
  protocols: {
    ...defaultSchema.protocols,
    href: ["http", "https", "mailto", "tel"],
    src: ["http", "https", "data"],
  },
};

export function SanitizedMarkdown({ content }: SanitizedMarkdownProps) {
  return (
    <div className="sanitized-markdown">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw, [rehypeSanitize, customSchema]]}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
