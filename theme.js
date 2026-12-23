// Runs before the page paints, so a saved light/dark choice never flashes.
{
  const root = document.documentElement, dark = matchMedia('(prefers-color-scheme: dark)');
  let saved = null;
  try { saved = localStorage.getItem('theme'); } catch {}
  if (saved) root.dataset.theme = saved;
  const sync = () => { root.dataset.shade = root.dataset.theme || (dark.matches ? 'dark' : 'light'); };
  sync();
  dark.addEventListener('change', sync);
}
