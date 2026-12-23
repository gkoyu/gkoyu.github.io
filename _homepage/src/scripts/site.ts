const root = document.documentElement;
const legacy: Record<string, string> = {
  '#about-me': 'about', '#-news': 'news', '#-publications': 'publications',
  '#-educations': 'experience', '#-honors-and-awards': 'honors', '#-interest': 'visitors',
  '#-welcome-to-my-website': 'visitors',
};
function followLegacyLink() {
  const id = legacy[location.hash];
  if (id) document.getElementById(id)?.scrollIntoView();
}
followLegacyLink();
window.addEventListener('hashchange', followLegacyLink);

document.addEventListener('click', async (e) => {
  const el = e.target as Element;
  if (el instanceof HTMLDialogElement) return el.close(); // a click outside the sheet
  const b = el.closest('button');
  if (!b) return;

  if (b.classList.contains('theme')) {
    const next = root.dataset.shade === 'dark' ? 'light' : 'dark';
    root.dataset.theme = root.dataset.shade = next;
    try { localStorage.setItem('theme', next); } catch {}
  } else if (b.dataset.open) {
    (document.getElementById(b.dataset.open) as HTMLDialogElement).showModal();
  } else if (b.classList.contains('close')) {
    b.closest('dialog')!.close();
  } else if (b.dataset.cite) {
    const dialog = document.getElementById(b.dataset.cite) as HTMLDialogElement, pre = dialog.querySelector('pre')!;
    try {
      await navigator.clipboard.writeText(pre.textContent!);
      const label = b.querySelector('span')!;
      label.textContent = 'Copied';
      setTimeout(() => (label.textContent = 'Cite'), 1600);
    } catch { // the browser refused: show the entry, already selected
      dialog.showModal();
      pre.scrollIntoView();
      getSelection()!.selectAllChildren(pre);
    }
  }
});
