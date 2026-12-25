// Runs before the page shows. It hides the sign on a shared link and picks the first theme.
(() => {
  const page = document.documentElement.classList;
  if (new URLSearchParams(location.search).get('u')) page.add('shared');
  if (matchMedia('(prefers-color-scheme: dark)').matches) page.add('dark');
})();
