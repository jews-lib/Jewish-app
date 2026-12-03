import sanitizeHtml from "sanitize-html";

const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    "b",
    "i",
    "em",
    "strong",
    "sup",
    "sub",
    "br",
    "span",
    "small",
    "big",
    "u",
    "p",
    "div",
    "a",
  ],
  allowedAttributes: {
    a: ["href", "target", "rel", "class"],
    span: ["class"],
    i: ["class"],
    b: ["class"],
    sup: ["class"],
    div: ["class"],
    p: ["class"],
  },
  allowedSchemes: ["http", "https", "mailto"],
  transformTags: {
    a: (tagName, attribs) => ({
      tagName,
      attribs: {
        ...attribs,
        target: "_blank",
        rel: "noopener noreferrer",
      },
    }),
  },
};

export function cleanSefariaHtml(value: unknown): string {
  if (value == null) return "";
  if (typeof value !== "string") return "";
  return sanitizeHtml(value, OPTIONS).trim();
}
