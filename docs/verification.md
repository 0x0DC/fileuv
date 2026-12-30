# Verifying FileUV

Build with `npm ci` and `npm run build`. The [README](../README.md) lists the automated checks. All examples used by tests are synthetic. The test runner launches its own server on loopback and uses separate browser contexts.

## Repeatable checks

- Rebuild from the lockfile with the same toolchain twice. Compare the bytes of `dist/index.html` and `dist/LICENSE.txt`. Any platform or dependency change should be recorded with the result.
- Open the downloaded file with the network disconnected and try each example. Reload while still offline. The inspector should reopen with an empty state.
- Load the production loopback preview, clear the browser network panel, then select a local synthetic file. Confirm no request appears while inspecting, revealing bytes, changing language, opening help or resetting.
- Use the keyboard to open and dismiss the suite directory, then run the sample pair. Verify visible focus and that the byte view responds to arrow keys. Use the text labels and underlines to verify the evidence independently of color.
- Check empty input, a four-byte PNG prefix and a text file with no extension. Leave the file unchanged. Confirm that dropping multiple files does not cause the browser to navigate to a file.
- Switch to English and Italian at 320 CSS pixels and on a larger screen. Test a long synthetic filename and inspect both masked and visible bytes.

## Scope

Automated accessibility scans and simulated touch scenarios cover a subset of real use. They do not establish accessibility conformance or physical-device compatibility. Screen readers, system file pickers, cloud-backed storage providers and browser extensions require separate checks where relevant.

On macOS, the Firefox launch helper creates a temporary user-home override for the test browser and removes it after the run. The test suite does not use a personal browser profile.
