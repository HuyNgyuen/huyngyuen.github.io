import { describe, it, expect } from "vitest";
import { serializeJsonLd } from "@/lib/jsonld";

describe("serializeJsonLd", () => {
  it("cannot close the script element it is embedded in", () => {
    const out = serializeJsonLd({ headline: "Why </script><script>alert(1)</script> breaks pages" });
    expect(out).not.toMatch(/<\/script/i);
    expect(JSON.parse(out).headline).toContain("</script>");
  });
});
