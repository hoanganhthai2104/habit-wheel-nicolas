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
