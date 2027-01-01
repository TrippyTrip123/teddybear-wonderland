/* Only in the Home Screen version: works offline, and can bring in a game from the old link. */
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
navigator.storage?.persist?.().catch(() => {});
{
  const first = !Object.keys(localStorage).some(k => k.startsWith('teddy-wonderland-'));
  if (first) {
    const b = document.createElement('button'); b.id = 'bring'; b.textContent = 'Bring my saved game';
    b.onclick = () => { document.getElementById('menu').click(); setTimeout(() => document.getElementById('code')?.focus(), 50); };
    document.querySelector('#title div').append(b);
    document.getElementById('play').addEventListener('click', () => b.remove());
  }
}
