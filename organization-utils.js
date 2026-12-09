export function summarizeWheel(wheel = {}, daysInMonth = 31) {
  const names = Array.isArray(wheel.names) ? wheel.names : [];
  const marks = wheel.marks && typeof wheel.marks === 'object' ? wheel.marks : {};
  return names.map((name, index) => {
    const completedDays = [];
    for (let day = 1; day <= daysInMonth; day += 1) {
      if (marks[`${index}-${day}`]) completedDays.push(day);
    }
    let bestStreak = 0;
    let streak = 0;
    for (let day = 1; day <= daysInMonth; day += 1) {
      if (completedDays.includes(day)) { streak += 1; bestStreak = Math.max(bestStreak, streak); }
      else streak = 0;
    }
    return { name: name || `Habit ${index + 1}`, completedDays, completed: completedDays.length, percentage: Math.round(completedDays.length / daysInMonth * 100), bestStreak };
  });
}

export function createInviteToken(random = crypto.randomUUID()) {
  return random.replaceAll('-', '').slice(0, 24);
}

export function summarizeMembers(members = [], wheels = {}, daysInMonth = 31) {
  const rows = members.map(member => {
    const habits = summarizeWheel(wheels[member.user_id], daysInMonth);
    const tasks = habits.reduce((sum, habit) => sum + habit.completed, 0);
    const possible = habits.length * daysInMonth;
    return { ...member, habits, tasks, percent: possible ? Math.round(tasks / possible * 100) : 0, streak: habits.reduce((best, habit) => Math.max(best, habit.bestStreak), 0) };
  }).sort((a, b) => b.tasks - a.tasks || b.percent - a.percent);
  return rows.map((row, index) => ({ ...row, rank: index + 1 }));
}

export function monthKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-01`;
}
