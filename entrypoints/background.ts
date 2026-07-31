export default defineBackground(() => {
  browser.action.onClicked.addListener(async (tab) => {
    if (tab.id == null) return;
    await browser.tabs.sendMessage(tab.id, { type: "modclear:clear" }).catch(() => undefined);
  });
});
