# FileUV privacy

## What the app reads

You choose one file through the browser picker or by dropping it. FileUV takes its name, size and browser-provided type. It requests a slice containing at most the first 512 bytes. It does not open a file preview, execute its contents, extract archives, enumerate directories, or read the clipboard. The four built-in examples are synthetic and use the same inspection path.

FileUV uses the browser language for its initial interface. Changing language affects only the current page. No preference is saved.

## Where the data goes

The built app processes the selection within the page. It has no upload route, account, analytics, tracking scripts or external font dependencies. It does not put your input into the URL, logs, persistent storage, browser history entries or a service worker cache. Its production content security policy restricts scripts and styles to the bundled contents and blocks network connections from application code.

The name, measurements and recognized signature are visible on screen. Bytes outside the signature are masked initially for personal files. **Reveal bytes** shows up to 64 bytes, and those values may expose private text. Anyone who can see the screen or a screenshot can see the same evidence.

**Reset**, replacing a file, or leaving the page cancels any in-flight app read and removes the current results. Reset drops the app’s references and clears its byte view. This is not a secure erase of browser memory or a change to the original file. The browser, extensions, operating system, file picker and cloud-backed file providers have their own behavior outside FileUV.

## Local and hosted use

When you load a web-hosted copy, the host receives normal web request information, such as your network address and requested path. Its operators control logs and any changes to the site. The standalone build includes its resources in one file. You can build it locally and open `dist/index.html` while disconnected.

Opening the UV Suite menu works offline. Choosing another tool follows a fixed link to GitHub Pages in a new tab. Your browser contacts the destination host without sending a referrer, your input or your results.

Development servers and test runners are separate tools with their own network behavior. Use synthetic data for debugging. When reporting an issue, share reproducible steps with an invented example. Leave personal filenames, real file contents and unredacted byte displays out of reports.
