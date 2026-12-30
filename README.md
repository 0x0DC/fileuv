# FileUV

[**Open FileUV**](https://0x0dc.github.io/fileuv/) · [Download 0.1.0](https://github.com/0x0DC/fileuv/releases/tag/v0.1.0) · [Source code](https://github.com/0x0DC/fileuv) · [Project page](https://orbitadc.it/progetti/fileuv/) · [UV Suite](https://orbitadc.it/progetti/uv-suite/)

**Compare a file’s name, declared MIME type and first bytes, on your own device.** FileUV is an English and Italian browser tool in UV Suite by Orbita DC. You can try it without supplying a file.

![FileUV finds a PNG signature in a synthetic file with a .txt extension. The first eight bytes are underlined.](docs/inspection.png)

## Two files, one extension

1. Open the built `index.html` in a modern browser. Choose **Plain text**.
2. Now choose **PNG in .txt**. The extension and declared type stay the same. The byte lens highlights `89 50 4E 47 0D 0A 1A 0A`, the PNG signature.
3. Pick a byte to see its zero-based position, decimal value, eight bits and printable ASCII equivalent. Arrow keys move through the values. Home and End jump to the first and last available bytes.
4. Try **Empty file** and **Partial signature** to see how uncertainty is reported. Use **Reset** to clear the view.

The FileUV brand opens a local directory of the five UV Suite tools. **Formats**, **Local only** and **Quick guide** explain the checks and limits. Use **IT** or **EN** to change the interface language.

## Inspect your own file

Select or drop a single file. FileUV reads up to **512 bytes** and displays up to **64**. Bytes outside the recognized signature stay masked for personal files. **Reveal bytes** may uncover private information, so check who can see your screen first.

| Observation | What it means |
| --- | --- |
| Extension | The final suffix in the name, if present. Control and formatting characters are marked explicitly. |
| Declared MIME | The value provided by the browser. It may be empty or derived from the name. |
| Suggested format | A recognized header or a tentative UTF-8 text interpretation based on the sample alone. |

Supported signatures include PNG, JPEG, GIF, WebP, WAV, PDF, ZIP and GZIP. The [format notes](docs/formats.md) describe what each rule covers. A matching signature can occur in an incomplete or misleading file. FileUV cannot establish file integrity, authenticity or safety.

## Build and run

Use a current Node.js 24 installation with npm. The repository has no production dependencies. The source `index.html` is the Vite entry point. Build the offline version before opening it directly.

```sh
npm ci
npm run build
```

Open `dist/index.html` directly, or run `npm run preview` to serve it on [the loopback interface](http://127.0.0.1:4713/). The standalone HTML includes the code, styles, icons and example data. Keep `dist/LICENSE.txt` with redistributed copies.

For development use `npm run dev`. Vite’s development server uses a live-reload connection. Use the built file for offline inspection.

## Verify

```sh
npm run check
npm test
npx playwright install chromium firefox webkit
npm run build
npm run test:e2e
```

The browser tests start their own preview server on port 4713. Stop any previous preview on that port first. If you already have Google Chrome, set `FILEUV_CHROME=1` to select it in place of Playwright Chromium.

Tests exercise the bundled examples, file input and drag-and-drop, narrow layouts, keyboard and touch interactions, reset during a read, offline loading, accessibility checks, storage and network behavior. The touch cases are simulated. [Verification notes](docs/verification.md) include manual checks and limitations.

## Privacy and license

Read [Privacy](PRIVACY.md) before sharing a screenshot or working with sensitive data. The production build operates wholly in the browser. A web host can receive ordinary page requests. The downloaded HTML also runs without an internet connection.

[MIT license](LICENSE) · FileUV contributors

## UV Suite repositories

[TextUV](https://github.com/0x0DC/textuv-inspector) · [TabUV](https://github.com/0x0DC/tabuv) · [LinkUV](https://github.com/0x0DC/linkuv) · [FileUV](https://github.com/0x0DC/fileuv) · [PhotoUV](https://github.com/0x0DC/photouv)

The tools work independently. The UV Suite menu opens the other apps in new tabs without passing your input or results.
