(() => {
  'use strict';

  const stateVersion = 2;
  const days = [
    { short: 'Seg', name: 'Segunda-feira' }, { short: 'Ter', name: 'Terça-feira' },
    { short: 'Qua', name: 'Quarta-feira' }, { short: 'Qui', name: 'Quinta-feira' },
    { short: 'Sex', name: 'Sexta-feira' }, { short: 'Sáb', name: 'Sábado' },
    { short: 'Dom', name: 'Domingo' },
  ];
  const categories = {
    wake: { name: 'Manhã', icon: 'sun', defaultEnergy: 0 }, work: { name: 'Trabalho', icon: 'briefcase' },
    break: { name: 'Pausa', icon: 'cup' }, movement: { name: 'Bem-estar', icon: 'leaf' },
    sleep: { name: 'Sono', icon: 'moon', defaultEnergy: 0 }, personal: { name: 'Pessoal', icon: 'circle' },
  };
  const levels = { 0: 'Sem gasto', 1: 'Baixa', 2: 'Média', 3: 'Alta' };
  const reminderOptions = [0, 5, 10, 15, 30, 60];
  const workdays = [0, 1, 2, 3, 4];
  const weekend = [5, 6];
  const everyDay = [...workdays, ...weekend];
  const exampleTasks = [
    ['morning', 'Acordar e tomar café', 'wake', 0, '07:00', '07:45', workdays],
    ['focus', 'Trabalho de foco', 'work', 3, '08:30', '11:30', workdays],
    ['lunch', 'Almoço e pausa', 'break', 1, '12:00', '13:00', workdays],
    ['work', 'Trabalho e reuniões', 'work', 2, '13:30', '17:00', workdays],
    ['walk', 'Caminhada ao ar livre', 'movement', 2, '18:00', '18:40', [0, 2, 4]],
    ['read', 'Tempo para ler', 'personal', 1, '18:00', '18:40', [1, 3]],
    ['weekend-morning', 'Acordar e tomar café', 'wake', 0, '08:00', '08:45', weekend],
    ['weekend-activity', 'Atividade ao ar livre', 'movement', 2, '10:00', '11:00', [5]],
    ['prepare', 'Preparar a próxima semana', 'personal', 1, '17:00', '17:30', [6]],
    ['sleep', 'Dormir', 'sleep', 0, '22:30', '07:00', [0, 1, 2, 3, 6]],
    ['weekend-sleep', 'Dormir', 'sleep', 0, '22:30', '08:00', [4, 5]],
  ];

  function newState(withExample = true) {
    return {
      version: stateVersion,
      defaultBudget: 12,
      budgets: everyDay.map(() => null),
      tasks: withExample ? exampleTasks.map(([id, title, category, energy, start, end, weekdays]) => ({
        id, title, category, energy, start, end, days: [...weekdays], recurring: true,
        date: null, notes: '', reminder: null,
      })) : [],
      completed: {},
      notified: {},
      desktopReminders: false,
      theme: 'dark',
      example: withExample,
    };
  }

  function weekday(date = new Date()) {
    return (date.getDay() + 6) % 7;
  }

  function shift(date, offset) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset);
  }

  function dateKey(date) {
    const twoDigits = (number) => String(number).padStart(2, '0');
    return `${date.getFullYear()}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())}`;
  }

  function weekDate(day, today) {
    return shift(today, day - weekday(today));
  }

  function nextDate(day, today) {
    return shift(today, (day - weekday(today) + 7) % 7);
  }

  function minutes(time) {
    const [hours, mins] = time.split(':').map(Number);
    return hours * 60 + mins;
  }

  function clockTime(value) {
    const hours = Math.floor(value / 60) % 24;
    return `${String(hours).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`;
  }

  function span(task) {
    const start = minutes(task.start);
    const end = minutes(task.end);
    return { start, end: end < start ? end + 1440 : end, overnight: end < start };
  }

  function durationLabel(count) {
    if (count < 60) return `${count} min`;
    const remainder = count % 60;
    return `${Math.floor(count / 60)} h${remainder ? ` ${remainder} min` : ''}`;
  }

  function sorted(tasks) {
    return [...tasks].sort((first, second) => first.start.localeCompare(second.start));
  }

  function onDate(state, date) {
    const key = dateKey(date);
    const day = weekday(date);
    return state.tasks.filter((task) => task.recurring ? task.days.includes(day) : task.date === key);
  }

  function isDone(state, id, date) {
    return state.completed[id]?.[date] === true;
  }

  function isMissed(state, task, today) {
    if (task.recurring || task.date >= dateKey(today) || isDone(state, task.id, task.date)) return false;
    const duringOvernight = span(task).overnight && task.date === dateKey(shift(today, -1))
      && today.getHours() * 60 + today.getMinutes() < minutes(task.end);
    return !duringOvernight;
  }

  function dayEntries(state, day, today) {
    const weekKey = dateKey(weekDate(day, today));
    const eligible = state.tasks.filter((task) => {
      if (!task.days.includes(day)) return false;
      if (task.recurring) return true;
      if (isMissed(state, task, today)) return false;
      return !isDone(state, task.id, task.date) || task.date >= weekKey;
    });
    return sorted(eligible).map((task) => {
      const date = task.recurring ? weekKey : task.date;
      return { task, date, done: isDone(state, task.id, date) };
    });
  }

  function dayStats(state, day, today) {
    const entries = dayEntries(state, day, today);
    return {
      entries,
      planned: entries.reduce((total, { task }) => total + task.energy, 0),
      done: entries.filter((entry) => entry.done).length,
      budget: state.budgets[day] ?? state.defaultBudget,
    };
  }

  function conflicts(state, day, today, entries) {
    const currentDay = weekDate(day, today);
    const pairs = [];
    const patterns = new Set();
    const addPair = (first, second) => {
      const key = `${first.id}/${second.id}`;
      if (patterns.has(key)) return;
      patterns.add(key);
      pairs.push([first, second]);
    };

    for (const offset of new Set([0, ...entries.filter((entry) => entry.date > dateKey(currentDay)).map(() => 7)])) {
      const date = shift(currentDay, offset);
      const tasks = sorted(onDate(state, date).filter((task) => !isMissed(state, task, today)));
      const carryover = onDate(state, shift(date, -1)).filter((task) => span(task).overnight);
      const following = onDate(state, shift(date, 1));

      tasks.forEach((task, index) => {
        const occupied = span(task);
        for (const earlier of [...carryover, ...tasks.slice(0, index)]) {
          const end = span(earlier).end - (carryover.includes(earlier) ? 1440 : 0);
          if (occupied.start < end) addPair(earlier, task);
        }
        if (occupied.overnight) {
          for (const later of following) {
            if (minutes(later.start) < occupied.end - 1440) addPair(task, later);
          }
        }
      });
    }
    return pairs;
  }

  function windows(state, day, today, entries) {
    const date = nextDate(day, today);
    const carryover = onDate(state, shift(date, -1)).filter((task) => span(task).overnight);
    const intervals = [...carryover.map((task) => ({ start: 0, end: span(task).end - 1440 })),
      ...entries.map(({ task }) => span(task))].sort((first, second) => first.start - second.start);
    const free = [];
    const evening = 21 * 60;
    let cursor = 8 * 60;

    for (const { start, end } of intervals) {
      if (start >= evening) break;
      if (start - cursor >= 25) free.push({ start: cursor, end: start });
      cursor = Math.max(cursor, end);
    }
    if (evening - cursor >= 25) free.push({ start: cursor, end: evening });
    return free;
  }

  function recommendations(state, day, today) {
    const stats = dayStats(state, day, today);
    const suggestions = [];
    const pending = stats.entries.filter((entry) => !entry.done);
    const heavy = pending.find(({ task }) => task.energy === 3);
    const flexible = [...pending].reverse().find(({ task }) => task.energy >= 2 && task.category !== 'sleep');
    const remaining = stats.budget - stats.planned;
    const overlaps = conflicts(state, day, today, stats.entries);

    if (overlaps.length) {
      const [first, second] = overlaps[0];
      suggestions.push({ icon: 'clock', title: 'Resolva horários sobrepostos',
        text: `“${first.title}” e “${second.title}” ocupam parte do mesmo horário. Ajuste um dos blocos para abrir espaço.`,
        task: second.id, action: 'Rever horário' });
    }
    if (remaining < 0) {
      const excess = Math.abs(remaining);
      const lighter = everyDay.filter((candidate) => candidate !== day).find((candidate) => {
        const other = dayStats(state, candidate, today);
        if (!flexible || other.budget - other.planned < flexible.task.energy) return false;
        const length = span(flexible.task).end - span(flexible.task).start;
        return windows(state, candidate, today, other.entries).some(({ start, end }) => end - start >= length);
      });
      const move = flexible && lighter !== undefined
        ? ` Se “${flexible.task.title}” for flexível, considere ${days[lighter].name.toLowerCase()}.`
        : ' Considere encurtar, dividir ou adiar um bloco de maior esforço.';
      suggestions.push({ icon: 'bolt', title: 'Alivie a carga do dia',
        text: `Seu plano passa ${excess} ${excess === 1 ? 'ponto' : 'pontos'} do limite.${move}`,
        task: flexible?.task.id, action: 'Rever tarefa' });
    } else if (remaining <= 2 && stats.entries.length) {
      suggestions.push({ icon: 'bolt', title: 'Preserve sua reserva de energia',
        text: remaining === 0 ? 'O plano ocupa todo o seu limite. Se precisar acrescentar um bloco, escolha algo sem gasto de energia.'
          : `Você tem ${remaining} ${remaining === 1 ? 'ponto livre' : 'pontos livres'}. Guarde essa margem para imprevistos ou para uma tarefa leve.` });
    }

    if (heavy) {
      const freeAfter = windows(state, day, today, stats.entries).find(({ start }) => start >= span(heavy.task).end);
      const next = `${heavy.task.end}–${clockTime(minutes(heavy.task.end) + 10)}`;
      const hasBuffer = minutes(heavy.task.end) < 1430 && !span(heavy.task).overnight
        && !stats.entries.some(({ task }) => task.id !== heavy.task.id
          && span(task).start < minutes(heavy.task.end) + 10 && span(task).end > minutes(heavy.task.end));
      suggestions.push({ icon: 'cup', title: 'Faça uma pausa depois do foco',
        text: hasBuffer ? `Reserve ${next} para descansar depois de “${heavy.task.title}”.`
          : `Deixe uma pausa curta depois de “${heavy.task.title}” e evite encaixar outro bloco pesado em seguida.`,
        slot: hasBuffer && remaining >= 1 ? { start: minutes(heavy.task.end), end: minutes(heavy.task.end) + 10, category: 'break' } : null,
        action: 'Planejar pausa' });
      if (freeAfter && remaining > 2) suggestions.push(freeWindow(freeAfter));
    }
    if (!heavy) {
      const free = windows(state, day, today, stats.entries)[0];
      if (free && remaining > 2) suggestions.push(freeWindow(free));
    }
    if (!stats.entries.some(({ task }) => task.category === 'sleep')) {
      suggestions.push({ icon: 'moon', title: 'Reserve um horário de dormir',
        text: 'Comece pelo horário em que deseja encerrar o dia e planeje os outros blocos ao redor dele.',
        slot: { start: 22 * 60 + 30, end: 7 * 60, category: 'sleep' }, action: 'Planejar sono' });
    }
    if (!suggestions.length) {
      suggestions.push({ icon: 'leaf', title: 'Mantenha espaço para mudanças',
        text: 'Confira os blocos com horário fixo. Use a margem entre eles para deslocamentos, pausas ou imprevistos.' });
    }
    return suggestions;
  }

  function freeWindow(window) {
    const end = Math.min(window.end, window.start + 30);
    return { icon: 'leaf', title: 'Use um intervalo para algo leve',
      text: `Entre ${clockTime(window.start)} e ${clockTime(end)}, há espaço para uma pausa, uma caminhada curta ou uma pequena pendência.`,
      slot: { start: window.start, end, category: 'personal' }, action: 'Usar intervalo' };
  }

  function reminderDue(state, now) {
    const candidates = [shift(now, 0), shift(now, 1)];
    const due = [];
    for (const date of candidates) {
      const key = dateKey(date);
      for (const task of onDate(state, date)) {
        if (task.reminder === null || isDone(state, task.id, key)) continue;
        const alertId = `${task.id}/${key}/${task.start}/${task.reminder}`;
        if (state.notified[alertId]) continue;
        const start = new Date(date);
        start.setMinutes(minutes(task.start));
        const delay = now.getTime() - (start.getTime() - task.reminder * 60000);
        if (delay >= 0 && delay < 90000) due.push({ task, alertId });
      }
    }
    return due;
  }

  function validDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const parsed = new Date(`${value}T00:00:00`);
    return Number.isFinite(parsed.getTime()) && dateKey(parsed) === value;
  }

  function validBudget(value) {
    return Number.isInteger(value) && value >= 1 && value <= 100;
  }

  function normalize(raw) {
    if (!raw || ![1, stateVersion].includes(raw.version) || !Array.isArray(raw.tasks) || !validBudget(raw.defaultBudget)
      || !Array.isArray(raw.budgets) || raw.budgets.length !== 7
      || !raw.budgets.every((value) => value === null || validBudget(value))) {
      throw new Error('Dados incompatíveis com o Ritmo.');
    }

    const state = newState(false);
    const ids = new Set();
    const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;
    state.tasks = raw.tasks.map((task) => {
      if (!task || typeof task.id !== 'string' || !/^[A-Za-z0-9-]{1,80}$/.test(task.id) || ids.has(task.id)
        || typeof task.title !== 'string' || !task.title.trim() || task.title.length > 80
        || typeof task.notes !== 'string' || task.notes.length > 500 || !Object.hasOwn(categories, task.category)
        || !Number.isInteger(task.energy) || !Object.hasOwn(levels, task.energy)
        || typeof task.start !== 'string' || typeof task.end !== 'string'
        || !timePattern.test(task.start) || !timePattern.test(task.end)
        || task.start === task.end || !Array.isArray(task.days) || !task.days.length
        || !task.days.every((day) => everyDay.includes(day)) || typeof task.recurring !== 'boolean'
        || (!task.recurring && (!validDate(task.date) || task.days.length !== 1
          || weekday(new Date(`${task.date}T00:00:00`)) !== task.days[0]))
        || (task.reminder !== null && !reminderOptions.includes(task.reminder))) {
        throw new Error('O backup contém uma tarefa inválida.');
      }
      ids.add(task.id);
      const { id, title, category, energy, start, end, days, recurring, date, notes, reminder } = task;
      return { id, title, category, energy, start, end, days: [...new Set(days)], recurring,
        date: recurring ? null : date, notes, reminder };
    });
    state.budgets = [...raw.budgets];
    state.defaultBudget = raw.defaultBudget;
    state.desktopReminders = raw.desktopReminders === true;
    if (raw.theme === 'light') state.theme = 'light';
    state.example = raw.example === true;
    if (raw.version === 1 && state.example) {
      for (const sample of newState().tasks.filter((task) => task.energy === 0)) {
        const saved = state.tasks.find(({ id }) => id === sample.id);
        if (JSON.stringify(saved) === JSON.stringify({ ...sample, energy: 1 })) saved.energy = 0;
      }
    }
    for (const id of ids) {
      const records = Object.hasOwn(raw.completed ?? {}, id) ? raw.completed[id] : null;
      if (records && typeof records === 'object') {
        state.completed[id] = Object.fromEntries(Object.entries(records).filter(([key, value]) => validDate(key) && value === true));
      }
    }
    if (raw.notified && typeof raw.notified === 'object') {
      state.notified = Object.fromEntries(Object.entries(raw.notified).filter(([key, value]) => {
        const [id, date, time, reminder] = key.split('/');
        return ids.has(id) && validDate(date) && timePattern.test(time) && reminderOptions.includes(Number(reminder)) && value === true;
      }));
    }
    return state;
  }

  const routine = { days, categories, levels, reminderOptions, newState, weekday, shift, dateKey,
    nextDate, minutes, clockTime, span, durationLabel, isDone, isMissed, dayStats, recommendations, reminderDue, normalize };
  if (typeof module !== 'undefined' && module.exports) module.exports = routine;
  else window.routine = routine;
})();
