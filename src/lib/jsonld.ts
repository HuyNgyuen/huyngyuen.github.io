/** JSON for a <script type="application/ld+json"> block; escapes "<" so content can never close the element. */
export function serializeJsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
