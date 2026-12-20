async function renderFlags() {
  const list = document.getElementById('flagList');
  const { examFlags = [] } = await chrome.storage.local.get('examFlags');

  list.innerHTML = '';
  if (examFlags.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty';
    empty.textContent = 'No suspicious tab or focus events recorded.';
    list.appendChild(empty);
    return;
  }

  for (const flag of examFlags.slice().reverse()) {
    const item = document.createElement('li');
    const title = flag.details?.title || flag.details?.reason || '';
    item.textContent = `[${flag.type}] ${flag.timestamp} ${title}`;
    list.appendChild(item);
  }
}

document.getElementById('refreshBtn').addEventListener('click', renderFlags);
document.getElementById('clearBtn').addEventListener('click', async () => {
  await chrome.storage.local.set({ examFlags: [] });
  await renderFlags();
});

renderFlags();
