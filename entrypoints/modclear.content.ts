const ARCHIVE_SELECTOR = ".ThreadPreview__controlIcon";
const HEADER_SELECTOR = ".ThreadPreviewViewerHeader";

async function clearNotifications(): Promise<void> {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const archiveIcons = Array.from(document.querySelectorAll<HTMLElement>(ARCHIVE_SELECTOR));
    if (archiveIcons.length === 0) break;
    archiveIcons.forEach((icon) => icon.click());
    await new Promise((resolve) => window.setTimeout(resolve, 250));
  }
}

function insertControl(): void {
  if (document.getElementById("clearAllInjected")) return;

  const header = document.querySelector<HTMLElement>(HEADER_SELECTOR);
  if (!header) return;

  const control = document.createElement("img");
  control.id = "clearAllInjected";
  control.className = "ThreadPreviewViewerHeader__icon";
  control.src = browser.runtime.getURL("/images/icon.png");
  control.alt = "Clear all moderator notifications";
  control.title = control.alt;
  control.style.cssText = "cursor:pointer;float:right;margin:10px 10px 0 0";
  control.addEventListener("click", () => void clearNotifications());
  control.addEventListener("mouseenter", () => {
    control.src = browser.runtime.getURL("/images/hover.png");
  });
  control.addEventListener("mouseleave", () => {
    control.src = browser.runtime.getURL("/images/icon.png");
  });
  header.append(control);
}

export default defineContentScript({
  matches: ["*://mod.reddit.com/*"],
  runAt: "document_idle",
  main(ctx) {
    insertControl();

    const observer = new MutationObserver(insertControl);
    observer.observe(document.documentElement, { childList: true, subtree: true });
    ctx.onInvalidated(() => observer.disconnect());

    browser.runtime.onMessage.addListener((message: unknown) => {
      if ((message as { type?: string })?.type !== "modclear:clear") return;
      void clearNotifications();
      return Promise.resolve({ ok: true });
    });
  }
});
