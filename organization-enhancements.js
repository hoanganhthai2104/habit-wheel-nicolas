function inviteUrl(token) { return `${location.origin}/organization?invite=${encodeURIComponent(token)}`; }

export function showInviteDialog(token) {
  const url = inviteUrl(token); document.querySelector('.org-invite-dialog')?.remove();
  const dialog = document.createElement('div'); dialog.className = 'org-invite-dialog'; dialog.innerHTML = `<div class="org-invite-card"><button type="button" class="org-invite-close" aria-label="Close">×</button><span class="org-eyebrow">INVITE MEMBERS</span><h2>Share this organization</h2><p class="org-muted">Send this invite link to your friends. They will join after signing in.</p><div class="org-link-box"><input readonly value="${url}"><button type="button" class="org-copy-dialog">Copy</button></div><p class="org-copy-status"></p></div>`; document.body.append(dialog);
  dialog.querySelector('.org-invite-close').onclick = () => dialog.remove(); dialog.addEventListener('click', event => { if (event.target === dialog) dialog.remove(); }); dialog.querySelector('.org-copy-dialog').onclick = async () => { await navigator.clipboard.writeText(url); dialog.querySelector('.org-copy-status').textContent = 'Invite link copied'; };
}

export function enhanceOrganizationShell(shell) {
  const select = shell.querySelector('.org-select');
  if (!select || shell.querySelector('.org-picker')) return;
  const picker = document.createElement('div'); picker.className = 'org-picker';
  const button = document.createElement('button'); button.type = 'button'; button.className = 'org-picker-button';
  const menu = document.createElement('div'); menu.className = 'org-picker-menu'; menu.hidden = true;
  const update = () => { const option = select.options[select.selectedIndex]; button.innerHTML = `<span class="org-picker-dot"></span><span>${option?.textContent || 'Select organization'}</span><span class="org-picker-chevron">⌄</span>`; };
  const rebuild = () => { menu.innerHTML = ([...select.options].filter(option => option.value).map((option, index) => `<button type="button" data-value="${option.value}"><span class="org-picker-dot"></span><span>${option.textContent}</span><small>Organization ${index + 1}</small></button>`).join('') || '<p class="org-picker-empty">No organizations yet</p>') + '<div class="org-picker-divider"></div><button type="button" class="org-picker-action org-picker-new">＋ New organization</button><button type="button" class="org-picker-action org-picker-join">↗ Join with invite</button>'; menu.querySelectorAll('button[data-value]').forEach(item => item.onclick = () => { select.value = item.dataset.value; select.dispatchEvent(new Event('change')); update(); menu.hidden = true; }); menu.querySelector('.org-picker-new').onclick = () => { shell.querySelector('.org-create-btn').click(); menu.hidden = true; }; menu.querySelector('.org-picker-join').onclick = () => { shell.querySelector('.org-join-btn').click(); menu.hidden = true; }; update(); };
  select.hidden = true; picker.append(button, menu); select.parentElement.append(picker); button.onclick = event => { event.stopPropagation(); rebuild(); menu.hidden = !menu.hidden; }; document.addEventListener('click', event => { if (!picker.contains(event.target)) menu.hidden = true; }); new MutationObserver(rebuild).observe(select, { childList: true }); rebuild();
}

export function enhanceInviteResults(root) {
  const observer = new MutationObserver(() => { const result = root.querySelector('.org-invite-result'); if (!result || !result.textContent.startsWith('Invite code:')) return; const token = result.textContent.replace('Invite code:', '').trim(); result.innerHTML = `<span>Invite link ready</span><button type="button" class="org-copy-invite">Copy link</button>`; result.querySelector('button').onclick = async () => { await navigator.clipboard.writeText(inviteUrl(token)); result.querySelector('button').textContent = 'Copied'; }; }); observer.observe(root, { childList: true, subtree: true, characterData: true });
}

export function inviteTokenFromUrl() { return new URLSearchParams(location.search).get('invite') || ''; }
