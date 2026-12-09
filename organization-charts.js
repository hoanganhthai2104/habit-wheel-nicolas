export function attachDashboardCharts(view) {
  const add = () => {
    if (view.querySelector('.org-chart-grid') || !view.querySelector('.org-panels')) return;
    const rows = [...view.querySelectorAll('.org-member-row')].map(row => ({ label: row.querySelector('strong')?.textContent || 'Member', tasks: Number(row.children[2]?.textContent || 0) })).filter(row => Number.isFinite(row.tasks));
    const max = Math.max(1, ...rows.map(row => row.tasks));
    const host = document.createElement('div'); host.className = 'org-chart-grid';
    host.innerHTML = `<section class="org-panel"><div class="org-panel-title"><div><span class="org-eyebrow">COMPLETION</span><h2>Tasks by member</h2></div><span class="org-muted">Completed marks</span></div><div class="org-chart"><div class="org-chart-bars">${rows.map(row => `<div class="org-chart-item"><div class="org-bar-track"><i style="height:${Math.max(4, row.tasks / max * 100)}%"></i></div><strong>${row.tasks}</strong><span title="${row.label}">${row.label.slice(0, 12)}</span></div>`).join('') || '<p class="org-muted">No task data yet.</p>'}</div></div></section><section class="org-panel"><div class="org-panel-title"><div><span class="org-eyebrow">QUICK STATS</span><h2>Team pulse</h2></div></div><div class="org-pulse"><span>Members with activity</span><strong>${rows.filter(row => row.tasks > 0).length}/${rows.length}</strong></div><div class="org-pulse"><span>Top score</span><strong>${Math.max(0, ...rows.map(row => row.tasks))}</strong></div><div class="org-pulse"><span>Average tasks</span><strong>${rows.length ? Math.round(rows.reduce((sum, row) => sum + row.tasks, 0) / rows.length) : 0}</strong></div></section>`;
    view.append(host);
  };
  const observer = new MutationObserver(add); observer.observe(view, { childList: true, subtree: true }); add();
}
