const SCROLL_TOLERANCE = 1;

export const getScrollHints = (tabs: HTMLElement) => ({
  canScrollStart: tabs.scrollLeft > SCROLL_TOLERANCE,
  canScrollEnd:
    tabs.scrollLeft + tabs.clientWidth < tabs.scrollWidth - SCROLL_TOLERANCE,
});

/** Scrolls the tab strip (not the page) so the selected tab ends up centered. */
export const centerSelectedTab = (tabs: HTMLElement) => {
  const selected = tabs.querySelector<HTMLElement>('[aria-current="page"]');
  if (!selected || typeof tabs.scrollTo !== 'function') return;

  const tabsRect = tabs.getBoundingClientRect();
  const selectedRect = selected.getBoundingClientRect();
  const left =
    selectedRect.left -
    tabsRect.left +
    tabs.scrollLeft -
    (tabs.clientWidth - selectedRect.width) / 2;

  tabs.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
};
