const extraColors = ['#ff9f57', '#d6a5ff', '#c5ec7a', '#ff7979', '#6ce8ee'];

export function extraHabitColor(id) {
  return extraColors[id - 5] ?? `hsl(${Math.round(id * 137.508) % 360} 80% ${id % 2 ? 61 : 77}%)`;
}

export function installHabitControls(wheel, tracker, effect, activeIds) {
  const colors = document.createElement('style');
  wheel.append(colors);
  const panel = document.createElement('details');
  panel.style.cssText = 'margin-block:12px;padding:8px 12px;border:1px solid currentColor;border-radius:12px';
  const summary = document.createElement('summary');
  summary.textContent = 'Manage habits';
  const add = document.createElement('button');
  add.type = 'button';
  add.textContent = '+ Add habit';
  add.onclick = () => {
    tracker.addHabit();
    const id = tracker.month.names.length - 1;
    requestAnimationFrame(() => document.getElementById('habit' + id)?.focus());
  };
  const list = document.createElement('ul');
  panel.append(summary, add, list);
  wheel.append(panel);

  effect(() => {
    panel.hidden = !tracker.canEditSetup;
    colors.textContent = Array.from({ length: tracker.month.names.length }, (_, id) => {
      if (id < 5) return '';
      const color = extraHabitColor(id);
      return `.h${id}{--c:${color};--o:color-mix(in srgb,${color} 30%,var(--stage))}`;
    }).join('\n');
    const items = activeIds().map(id => {
      const row = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = 'Stop tracking';
      const name = tracker.month.names[id]?.trim() || 'Habit ' + (id + 1);
      button.setAttribute('aria-label', 'Stop tracking ' + name);
      button.onclick = () => {
        tracker.archiveHabit(id);
        summary.focus();
      };
      row.append(name + ' ', button);
      return row;
    });
    list.replaceChildren(...items);
  });
}
