/**
 * Markdown for the build assistant's replies (ADR 0065). The model's text is
 * untrusted: raw HTML is off (markdown-it escapes it), images are dropped,
 * and links must be https or point inside this site. External links open in
 * a new tab without access to this page.
 */
import MarkdownIt from "markdown-it";

export function isAllowedLink(href: string): boolean {
  const value = href.trim();
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

const md = new MarkdownIt({ html: false, linkify: false, breaks: true, typographer: false });
md.validateLink = isAllowedLink;
md.disable(["image"]);

const defaultLinkOpen =
  md.renderer.rules.link_open ?? ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options));
md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
  const token = tokens[idx];
  const href = String(token.attrGet("href") ?? "");
  if (!href.startsWith("/")) {
    token.attrSet("target", "_blank");
    token.attrSet("rel", "noopener noreferrer");
  }
  return defaultLinkOpen(tokens, idx, options, env, self);
};

export function renderAgentMarkdown(text: string): string {
  return md.render(text);
}
