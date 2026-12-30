# How FileUV weighs evidence

The [analysis module](../src/analysis.ts) derives a suggestion from bytes before it compares any file labels. It checks offset zero and highlights only bytes used by each signature. An unsupported or missing label reduces the amount that can be compared. A disagreement with a known label is called out even if the second label is absent.

| Suggestion | Evidence used |
| --- | --- |
| PNG | The full eight-byte signature. If a complete first IHDR chunk is present with the expected length and plausible positive dimensions, the width and height are also reported as claims from the header. |
| JPEG | Three marker bytes, FF D8 FF. |
| GIF | The GIF87a or GIF89a version prefix. |
| WebP | RIFF, a four-byte length field skipped by this check, then WEBPVP. |
| WAV | RIFF, a skipped four-byte length, then WAVE. |
| PDF | The %PDF- prefix. |
| ZIP | A local file header marker or an end-of-central-directory marker. |
| GZIP | The 1F 8B marker and 08 compression method. |
| Possible UTF-8 text | No supported binary signature and a UTF-8 sample meeting the heuristic below. |

The PNG rule references the [W3C PNG specification](https://www.w3.org/TR/png-3/). Several other byte patterns follow the [WHATWG MIME Sniffing Standard](https://mimesniff.spec.whatwg.org/). FileUV implements a small set of educational checks, not the complete browser MIME sniffing algorithm.

A partial known signature can leave the result inconclusive. A tiny text sample may also resemble a signature prefix. ZIP-based documents such as DOCX and EPUB can have a ZIP header. FileUV reports a possible container and leaves its actual contents unverified.

## Text heuristic

The sample must be at least four bytes, decode as UTF-8 using [TextDecoder](https://encoding.spec.whatwg.org/#interface-textdecoder) in fatal mode, and contain at least two non-whitespace characters. Tabs, carriage returns and line feeds are accepted. Other C0 and C1 control characters and DEL rule out the estimate. A partial scalar at the 512-byte cut is tolerated only if the file continues. A UTF-8 byte order mark is highlighted when present.

Other encodings can be missed. Binary data that happens to start with printable bytes can resemble text. A text estimate cannot validate JSON, HTML, SVG or any other language.

## Limits

The [File API](https://www.w3.org/TR/FileAPI/) supplies metadata and the bounded byte slice. The extension and declared type may come from the same source. The byte inspector does not parse the full file, validate checksums, decrypt, render or decompress the contents. A header can be copied into an unrelated file. Agreement between the clues cannot establish whether a file is safe to open.
