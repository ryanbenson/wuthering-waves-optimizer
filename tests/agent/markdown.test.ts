import { describe, expect, it } from "vitest";
import { isAllowedLink, renderAgentMarkdown } from "../../src/agent/markdown";

describe("renderAgentMarkdown (ADR 0065)", () => {
  it("renders formatting", () => {
    expect(renderAgentMarkdown("**Bold** and a list:\n\n- one\n- two")).toContain("<strong>Bold</strong>");
    expect(renderAgentMarkdown("- one")).toContain("<li>one</li>");
  });

  it("escapes raw HTML", () => {
    const html = renderAgentMarkdown('<img src=x onerror="alert(1)"><script>alert(1)</script>');
    expect(html).not.toContain("<img");
    expect(html).not.toContain("<script");
    expect(html).toContain("&lt;script&gt;");
  });

  it("drops unsafe links and images, opens external links safely", () => {
    expect(renderAgentMarkdown("[x](javascript:alert(1))")).not.toContain("<a");
    expect(renderAgentMarkdown("[x](http://example.com)")).not.toContain("<a");
    expect(renderAgentMarkdown("![x](https://example.com/a.png)")).not.toContain("<img");
    expect(renderAgentMarkdown("[guide](/info/guides)")).toContain('<a href="/info/guides">');
    expect(renderAgentMarkdown("[wiki](https://example.com)")).toContain('target="_blank" rel="noopener noreferrer"');
  });

  it("allows https and same-site paths only", () => {
    expect(isAllowedLink("https://a.b")).toBe(true);
    expect(isAllowedLink("/x")).toBe(true);
    expect(isAllowedLink("//evil.example")).toBe(false);
    expect(isAllowedLink("data:text/html,hi")).toBe(false);
    expect(isAllowedLink("JAVASCRIPT:alert(1)")).toBe(false);
  });
});
