(() => {
  'use strict';

  const R = window.routine;
  const storageKey = 'ritmo.rotina.v1';
  const main = document.querySelector('#main');
  const dialog = document.querySelector('#dialog');
  const nav = document.querySelector('#navigation');
  const sidebarFooter = document.querySelector('#sidebar-footer');
  const toasts = document.querySelector('#toasts');
  let storageAvailable = true;
  let state = load();
  let today = new Date();
  let selectedDay = R.weekday(today);
  let view = 'daily';
  let page = 'planner';
  let activeSuggestions = [];
  let alertRegistration;

  const icons = {
    calendar: '<rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M7.5 3v4m9-4v4m-13 3h17m-12 4h2m3 0h2m-7 3h2"/>',
    calendarDays: '<rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M7.5 3v4m9-4v4m-13 3h17"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01M16 17h.01" stroke-width="2.5"/>',
    sparkle: '<path d="M10 2.5 12 8l5.5 2-5.5 2-2 5.5L8 12l-5.5-2L8 8l2-5.5Zm8.5 10 1.2 3.2 3.3 1.3-3.3 1.2-1.2 3.3-1.3-3.3-3.2-1.2 3.2-1.3 1.3-3.2Z"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M10 3h4l.7 2.4 2 .9 2.2-.9 2.2 3.8-1.6 1.8v2l1.6 1.8-2.2 3.8-2.2-.9-2 .9L14 21h-4l-.7-2.4-2-.9-2.2.9-2.2-3.8L4.5 13v-2L2.9 9.2l2.2-3.8 2.2.9 2-.9L10 3Z"/>',
    shield: '<path d="M12 22s7-3 7-9V5l-7-3-7 3v8c0 6 7 9 7 9Z"/><path d="m9 12 2 2 4-4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
    grid: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
    bolt: '<path d="m13 2-8 12h6l-1 8 9-12h-6l1-8Z"/>',
    sliders: '<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2" fill="currentColor" stroke="none"/><circle cx="15" cy="17" r="2" fill="currentColor" stroke="none"/>',
    arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
    chevron: '<path d="m9 6 6 6-6 6"/>',
    back: '<path d="M20 12H5m6 6-6-6 6-6"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4"/>',
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M3 12a21 21 0 0 0 18 0m-9 1v2"/>',
    cup: '<path d="M4 8h12v7a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8Zm12 1h2a2 2 0 1 1 0 4h-2M3 22h16M8 2v3m4-3v3"/>',
    leaf: '<path d="M20.5 3.5c.5 8-1 14-8 14a6 6 0 0 1-6-6c0-7 6-8.5 14-8Zm-5 5L4 20"/>',
    moon: '<path d="M20.7 15a8.5 8.5 0 0 1-11.7-11.7A8.5 8.5 0 1 0 20.7 15Z"/>',
    circle: '<circle cx="12" cy="12" r="8"/><path d="M12 8v8m-4-4h8"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    bell: '<path d="M18 8a6 6 0 1 0-12 0c0 5-3 6-3 8h18c0-2-3-3-3-8m-8 11a2 2 0 0 0 4 0"/>',
    repeat: '<path d="m17 2 3 3-3 3M4 11V8a3 3 0 0 1 3-3h13M7 22l-3-3 3-3m13-3v3a3 3 0 0 1-3 3H4"/>',
    download: '<path d="M12 3v12m-4-4 4 4 4-4M4 16v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',
    upload: '<path d="M12 15V3m-4 4 4-4 4 4M4 16v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',
    trash: '<path d="M4 6h16M9 6V4h6v2m3 0-1 14H7L6 6m4 4v6m4-6v6"/>',
  };

  function icon(name, size = 19) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
  }

  function escape(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    })[character]);
  }

  function load() {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? R.normalize(JSON.parse(saved)) : R.newState();
    } catch {
      storageAvailable = false;
      return R.newState();
    }
  }

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
      storageAvailable = true;
    } catch {
      storageAvailable = false;
      toast('O navegador não conseguiu salvar. Exporte um backup para guardar suas alterações.');
    }
  }

  function toast(message, symbol = 'check', sticky = false) {
    const item = document.createElement('div');
    item.className = 'toast';
    item.innerHTML = `${icon(symbol, 18)}<span>${escape(message)}</span><button class="icon-button" type="button" aria-label="Fechar mensagem">${icon('close', 16)}</button>`;
    item.querySelector('button').addEventListener('click', () => item.remove());
    toasts.append(item);
    if (!sticky) window.setTimeout(() => item.remove(), 4200);
  }

  function navButton(action, symbol, label, active) {
    return `<button class="nav-link${active ? ' active' : ''}" type="button" data-action="${action}" aria-label="${label}" title="${label}"${active ? ' aria-current="page"' : ''}>${icon(symbol, 19)}<span>${label}</span></button>`;
  }

  function applyTheme() {
    document.documentElement.dataset.theme = state.theme;
    document.querySelector('meta[name="theme-color"]').content = state.theme === 'dark' ? '#151a17' : '#f7f8f4';
    const option = dialog.querySelector(`input[name="theme"][value="${state.theme}"]`);
    if (option) option.checked = true;
  }

  function render() {
    applyTheme();
    const focused = document.activeElement;
    const focusData = focused?.closest('#main, #navigation') && focused.dataset.action ? { ...focused.dataset } : null;
    today = new Date();
    nav.innerHTML = navButton('planner', 'calendar', 'Planejamento', page === 'planner')
      + navButton('insights', 'sparkle', 'Sugestões', page === 'insights')
      + navButton('settings', 'settings', 'Configurações', false);
    sidebarFooter.innerHTML = `<button class="storage-info" type="button" data-action="settings">
      <span class="storage-icon">${icon('shield', 17)}</span>
      <span><strong>${storageAvailable ? 'Armazenamento local' : 'Salvamento indisponível'}</strong><small>${storageAvailable ? 'Salvo neste navegador' : 'Exporte um backup'}</small></span>
    </button>`;
    const week = R.days.map((_, day) => R.dayStats(state, day, today));
    activeSuggestions = R.recommendations(state, selectedDay, today);
    main.innerHTML = page === 'planner' ? planner(week) : insights(week);
    if (focusData) {
      const target = [...document.querySelectorAll('#main [data-action], #navigation [data-action]')]
        .find((button) => Object.entries(focusData).every(([key, value]) => button.dataset[key] === value));
      target?.focus({ preventScroll: true });
    }
  }

  function header(title, subtitle) {
    return `<header class="page-header">
      <div><h1>${title}<span>.</span></h1><p class="page-subtitle">${subtitle}</p></div>
      <button class="button primary new-task" type="button" data-action="new">${icon('plus', 19)} Nova tarefa</button>
    </header>`;
  }

  function toolbar(week) {
    const showModes = page === 'planner';
    return `<section class="week-picker" aria-label="Escolher dia e visualização">
      <div class="week-toolbar">
        <div class="week-label">${icon('calendarDays', 19)}<span>Semana padrão</span></div>
        <div class="view-controls">
          <button class="button today-button" type="button" data-action="today">Hoje</button>
          ${showModes ? `<div class="view-toggle" role="group" aria-label="Visualização">
            <button type="button" data-action="view" data-view="daily" aria-pressed="${view === 'daily'}">${icon('list', 16)} Dia</button>
            <button type="button" data-action="view" data-view="weekly" aria-pressed="${view === 'weekly'}">${icon('grid', 15)} Semana</button>
          </div>` : ''}
        </div>
      </div>
      <div class="day-strip" role="group" aria-label="Dias da semana">
        ${R.days.map(({ short, name }, day) => {
          const { entries, planned, budget } = week[day];
          const active = selectedDay === day && (view === 'daily' || !showModes);
          const current = day === R.weekday(today);
          return `<button class="day-button ${active ? 'selected' : ''}" type="button" data-action="day" data-day="${day}"
            aria-pressed="${active}" aria-label="${name}${current ? ', hoje' : ''}, ${entries.length} blocos">
            <span class="day-top"><strong>${short}</strong>${current ? '<span class="today-dot" title="Hoje"></span>' : ''}</span>
            <span class="day-meta${planned > budget ? ' over' : ''}">${entries.length ? `${planned} <span>pts</span>` : '<span>Livre</span>'}</span>
          </button>`;
        }).join('')}
      </div>
    </section>`;
  }

  function planner(week) {
    const stats = week[selectedDay];
    const pending = state.tasks.filter((task) => R.isMissed(state, task, today));
    return header('Minha rotina', 'Planeje sua semana e acompanhe sua energia.')
      + toolbar(week)
      + (view === 'weekly' ? weeklyBoard(week) : `<div class="daily-grid">
        ${timeline(stats)}<aside class="day-aside" aria-label="Energia e sugestões">
          ${energyCard(stats)}${insightCard()}
          ${pending.length ? `<button class="pending-banner" type="button" data-action="insights">${icon('clock', 18)} <span>${pending.length} ${pending.length === 1 ? 'tarefa avulsa pendente' : 'tarefas avulsas pendentes'}</span>${icon('chevron', 16)}</button>` : ''}
        </aside></div>`);
  }

  function timeline(stats) {
    const count = stats.entries.length;
    const current = selectedDay === R.weekday(today);
    const summary = count ? `${count} ${count === 1 ? 'bloco planejado' : 'blocos planejados'} · ${stats.done} ${stats.done === 1 ? 'concluído' : 'concluídos'}` : 'Sem blocos planejados';
    return `<section class="panel schedule" aria-labelledby="day-title">
      <div class="schedule-header"><div><div class="schedule-heading"><h2 id="day-title">${R.days[selectedDay].name}</h2>${current ? '<span class="today-pill">Hoje</span>' : ''}</div><p>${summary}</p></div>
      <button class="icon-button add-icon" type="button" data-action="new" aria-label="Adicionar bloco ao dia" title="Adicionar bloco">${icon('plus', 20)}</button>
      <button class="mobile-energy${stats.planned > stats.budget ? ' over' : ''}" type="button" data-action="budget" aria-label="Energia do dia, ${stats.planned} de ${stats.budget} pontos. Ajustar limite">${icon('bolt', 15)} ${stats.planned}/${stats.budget} pts</button></div>
      ${count ? `<ol class="timeline">${stats.entries.map(taskRow).join('')}</ol>` : `<div class="empty-day">
        <span class="empty-icon">${icon('calendar', 25)}</span><h3>Seu dia está livre</h3><p>Adicione um bloco para começar a montar sua rotina.</p>
        <button class="button secondary" type="button" data-action="new">${icon('plus', 17)} Adicionar bloco</button></div>`}
      ${count ? `<div class="schedule-footer"><button class="text-button" type="button" data-action="new">${icon('plus', 16)} Adicionar bloco</button></div>` : ''}
    </section>`;
  }

  function taskRow({ task, date, done }) {
    const category = R.categories[task.category];
    const time = R.span(task);
    const duration = R.durationLabel(time.end - time.start);
    const recurrence = task.recurring ? '' : '<span class="detail-separator"></span><span>Avulsa</span>';
    return `<li class="timeline-row category-${task.category}${done ? ' is-done' : ''}">
      <div class="time-label"><strong>${task.start}</strong><span>${task.end}${time.overnight ? ' <span title="Dia seguinte">+1</span>' : ''}</span></div>
      <div class="track" aria-hidden="true"><span></span></div>
      <div class="task-card">
        <button class="task-main" type="button" data-action="edit" data-id="${task.id}" aria-label="Editar ${escape(task.title)}">
          <span class="category-icon">${icon(category.icon, 19)}</span>
          <span class="task-details"><strong>${escape(task.title)}</strong>
            <span class="task-meta"><span>${category.name}</span><span class="detail-separator"></span><span>${duration}</span>${recurrence}${task.reminder === null ? '' : `<span title="Com lembrete">${icon('bell', 13)}</span>`}</span>
          </span>
        </button>
        <span class="energy-chip energy-${task.energy}" title="${task.energy} ${task.energy === 1 ? 'ponto' : 'pontos'} de energia"><span></span>${R.levels[task.energy]}</span>
        <button class="task-check" type="button" data-action="check" data-id="${task.id}" data-date="${date}" aria-pressed="${done}" aria-label="${done ? 'Reabrir' : 'Concluir'} ${escape(task.title)}" title="${done ? 'Reabrir tarefa' : 'Concluir tarefa'}">${done ? icon('check', 15) : ''}</button>
      </div></li>`;
  }

  function energyCard({ planned, budget }) {
    const remaining = budget - planned;
    const status = remaining < 0 ? `${Math.abs(remaining)} ${remaining === -1 ? 'ponto' : 'pontos'} acima do limite` : (remaining === 0 ? 'Limite atingido' : `${remaining} ${remaining === 1 ? 'ponto restante' : 'pontos restantes'}`);
    const ratio = Math.min(planned / budget, 1) * 100;
    return `<section class="panel energy-panel" aria-labelledby="energy-title">
      <div class="card-heading"><span class="heading-icon">${icon('bolt', 21)}</span><h2 id="energy-title">Energia do dia</h2><button class="icon-button" type="button" data-action="budget" title="Ajustar limite de energia" aria-label="Ajustar limite de energia">${icon('sliders', 19)}</button></div>
      <div class="energy-numbers"><strong>${planned}</strong><span> / ${budget} pts</span></div>
      <div class="energy-bar${remaining < 0 ? ' over' : ''}" role="img" aria-label="${planned} de ${budget} pontos planejados"><span style="--progress: ${ratio}%"></span></div>
      <div class="energy-status${remaining < 0 ? ' over' : ''}"><span></span>${status}</div>
      <div class="energy-legend" aria-label="Pontuação por nível">
        ${Object.entries(R.levels).map(([value, name]) => `<span class="energy-${value}"><i></i>${name} <b>${value}</b></span>`).join('')}
      </div></section>`;
  }

  function insightCard() {
    const suggestion = activeSuggestions[0];
    return `<section class="insight-panel" aria-labelledby="insight-title">
      <div class="card-heading"><span class="heading-icon">${icon('sparkle', 22)}</span><h2 id="insight-title">Sugestões para o dia</h2></div>
      <h3>${escape(suggestion.title)}</h3><p>${escape(suggestion.text)}</p>
      <button class="text-button" type="button" data-action="insights">Ver sugestões ${icon('arrow', 17)}</button>
    </section>`;
  }

  function weeklyBoard(week) {
    const total = week.reduce((sum, day) => sum + day.entries.length, 0);
    const completed = week.reduce((sum, day) => sum + day.done, 0);
    return `<section class="panel weekly-panel" aria-labelledby="weekly-title">
      <div class="schedule-header"><div><h2 id="weekly-title">Visão semanal</h2><p>${total} ${total === 1 ? 'bloco planejado' : 'blocos planejados'} · ${completed} ${completed === 1 ? 'concluído' : 'concluídos'}</p></div></div>
      <div class="weekly-grid">${week.map((stats, day) => `
        <section class="week-column${day === R.weekday(today) ? ' current' : ''}" aria-label="${R.days[day].name}">
          <button class="week-column-heading" type="button" data-action="day" data-day="${day}" aria-label="Abrir ${R.days[day].name}">
            <strong>${R.days[day].short}${day === R.weekday(today) ? '<span class="today-dot" title="Hoje"></span>' : ''}</strong><span class="${stats.planned > stats.budget ? 'over' : ''}">${stats.planned}/${stats.budget} pts</span>
          </button>
          ${stats.entries.map(({ task, done }) => `<button class="week-task category-${task.category}${done ? ' is-done' : ''}" type="button" data-action="edit" data-id="${task.id}" data-day="${day}">
            <span>${task.start}${done ? icon('check', 13) : ''}</span><strong>${escape(task.title)}</strong></button>`).join('')}
          <button class="week-add" type="button" data-action="new" data-day="${day}" aria-label="Adicionar bloco em ${R.days[day].name}">${icon('plus', 17)} Adicionar</button>
        </section>`).join('')}</div>
    </section>`;
  }

  function insights(week) {
    const pending = state.tasks.filter((task) => R.isMissed(state, task, today));
    return header('Sugestões', 'Ajustes a partir dos seus horários e da energia que você quer gastar.') + toolbar(week)
      + `<div class="daily-grid"><section class="panel advice-panel" aria-labelledby="advice-title">
        <div class="schedule-header"><div><h2 id="advice-title">${R.days[selectedDay].name}</h2><p>Ideias para ajustar o seu dia</p></div></div>
        <div class="advice-list">${activeSuggestions.map((suggestion, index) => `<article class="advice-row">
          <span class="heading-icon">${icon(suggestion.icon, 20)}</span><div><h3>${escape(suggestion.title)}</h3><p>${escape(suggestion.text)}</p>
          ${suggestion.slot || suggestion.task ? `<button class="text-button" type="button" data-action="apply" data-index="${index}">${suggestion.action} ${icon('arrow', 16)}</button>` : ''}</div></article>`).join('')}</div>
        ${pending.length ? `<div class="pending-list"><h3>Tarefas avulsas pendentes</h3><p>Remarque ou conclua os blocos que ficaram pendentes.</p>
          ${pending.map((task) => `<div class="pending-item"><button class="pending-edit" type="button" data-action="edit" data-id="${task.id}" aria-label="Remarcar ${escape(task.title)}"><span>${escape(task.title)}</span>${icon('chevron', 16)}</button>
          <button class="task-check" type="button" data-action="check" data-id="${task.id}" data-date="${task.date}" aria-pressed="false" aria-label="Concluir ${escape(task.title)}" title="Concluir tarefa"></button></div>`).join('')}</div>` : ''}
      </section><aside class="day-aside" aria-label="Energia">${energyCard(week[selectedDay])}</aside></div>`;
  }

  function showDialog(content) {
    dialog.innerHTML = content;
    if (!dialog.open) dialog.showModal();
    dialog.querySelector('[autofocus]')?.focus();
  }

  function dialogHeading(title, subtitle) {
    return `<header class="dialog-header"><div><h2 id="dialog-title">${title}</h2><p>${subtitle}</p></div>
      <button class="icon-button" type="button" data-action="close" aria-label="Fechar">${icon('close', 21)}</button></header>`;
  }

  function taskDialog(task, day, slot) {
    const wasMissed = task && R.isMissed(state, task, today);
    const recurring = task?.recurring ?? false;
    const days = task?.days ?? [day];
    const start = task?.start ?? (slot ? R.clockTime(slot.start) : '09:00');
    const end = task?.end ?? (slot ? R.clockTime(slot.end) : '09:30');
    const category = task?.category ?? slot?.category ?? 'personal';
    const energy = task?.energy ?? R.categories[category].defaultEnergy ?? 1;
    const title = task?.title ?? (slot?.category === 'break' ? 'Pausa' : (slot?.category === 'sleep' ? 'Dormir' : ''));
    const dayHelp = () => recurring ? 'A tarefa reaparece nos dias selecionados.' : 'Escolha um dia. A tarefa acontece uma vez, na próxima ocorrência desse dia.';

    showDialog(`${dialogHeading(task ? (wasMissed ? 'Remarcar tarefa' : 'Editar tarefa') : 'Nova tarefa', 'Escolha um horário e estime o esforço do bloco.')}
      <form id="task-form" class="dialog-form" data-id="${task?.id ?? ''}" data-day="${day}">
        <label class="field">Nome da tarefa <input name="title" required maxlength="80" placeholder="Ex. preparar o almoço" value="${escape(title)}" autofocus></label>
        <div class="form-row">
          <label class="field">Começa às <input type="time" name="start" required value="${start}"></label>
          <label class="field">Termina às <input type="time" name="end" required value="${end}" aria-describedby="night-note"></label>
        </div>
        <p id="night-note" class="field-note overnight-note"${end < start ? '' : ' hidden'}>${icon('moon', 14)} Este bloco termina no dia seguinte.</p>
        <div class="form-row">
          <label class="field">Categoria <select name="category">${Object.entries(R.categories).map(([value, info]) => `<option value="${value}"${value === category ? ' selected' : ''}>${info.name}</option>`).join('')}</select></label>
          <label class="field">Lembrete <select name="reminder"><option value="">Sem lembrete</option>${R.reminderOptions.map((value) => `<option value="${value}"${value === task?.reminder ? ' selected' : ''}>${value === 0 ? 'No horário' : `${value} min antes`}</option>`).join('')}</select></label>
        </div>
        <fieldset class="field-set"><legend>Energia</legend><div class="energy-options">
          ${Object.entries(R.levels).map(([value, name]) => `<label class="energy-option energy-${value}"><input type="radio" name="energy" value="${value}" required${Number(value) === energy ? ' checked' : ''}><span><i></i>${name} <b>${value}</b></span></label>`).join('')}
        </div></fieldset>
        <fieldset class="field-set"><legend>Dias</legend>
          <label class="repeat-label"><input type="checkbox" name="recurring"${recurring ? ' checked' : ''}> Repetir toda semana</label>
          <div class="form-days">${R.days.map(({ short, name }, index) => `<label><input type="${recurring ? 'checkbox' : 'radio'}" name="days" value="${index}" aria-label="${name}"${days.includes(index) ? ' checked' : ''}><span>${short}</span></label>`).join('')}</div>
          <p class="field-note" id="days-help">${dayHelp()}</p>
        </fieldset>
        <label class="field"><span>Notas <span class="optional">opcional</span></span><textarea name="notes" maxlength="500" rows="2" placeholder="Algo que você quer lembrar?">${escape(task?.notes ?? '')}</textarea></label>
        <p class="form-error" role="alert" hidden></p>
        <footer class="dialog-actions">
          ${task ? `<button class="button danger" type="button" data-action="delete" data-id="${task.id}">${icon('trash', 17)} Excluir</button>` : ''}
          <button class="button secondary" type="button" data-action="close">Cancelar</button>
          <button class="button primary" type="submit">${task ? 'Salvar alterações' : 'Criar tarefa'}</button>
        </footer>
      </form>`);
  }

  function budgetDialog() {
    const override = state.budgets[selectedDay];
    showDialog(`${dialogHeading('Limite de energia', `Ajuste o orçamento de ${R.days[selectedDay].name.toLowerCase()}.`)}
      <form id="budget-form" class="dialog-form">
        <label class="field">Limite do dia em pontos <input type="number" name="budget" min="1" max="100" step="1" required value="${override ?? state.defaultBudget}" autofocus></label>
        <label class="repeat-label"><input type="checkbox" name="useDefault"${override === null ? ' checked' : ''}> Usar o limite padrão de ${state.defaultBudget} pontos</label>
        <p class="field-note">Sem gasto vale 0 pontos. Energia baixa, média e alta custam 1, 2 e 3 pontos.</p>
        <footer class="dialog-actions"><button class="button secondary" type="button" data-action="close">Cancelar</button><button class="button primary" type="submit">Salvar limite</button></footer>
      </form>`);
  }

  function settingsDialog() {
    const supported = window.isSecureContext && 'Notification' in window;
    const permission = supported ? Notification.permission : '';
    const alertsEnabled = permission === 'granted' && state.desktopReminders;
    showDialog(`${dialogHeading('Configurações', 'Personalize o Ritmo e gerencie os dados da sua rotina.')}
      <div class="settings-content">
        <fieldset class="field-set theme-field">
          <legend>Aparência</legend>
          <div class="theme-options">
            <label class="theme-option"><input type="radio" name="theme" value="light"${state.theme === 'light' ? ' checked' : ''}><span>${icon('sun', 17)} Claro</span></label>
            <label class="theme-option"><input type="radio" name="theme" value="dark"${state.theme === 'dark' ? ' checked' : ''}><span>${icon('moon', 17)} Escuro</span></label>
          </div>
        </fieldset>
        <form id="settings-form" class="settings-section">
          <h3>Energia padrão</h3><p>Vale para os dias sem um limite individual.</p>
          <div class="settings-row"><label class="field">Pontos por dia <input name="defaultBudget" required type="number" min="1" max="100" step="1" value="${state.defaultBudget}"></label><button class="button secondary" type="submit">Salvar padrão</button></div>
        </form>
        <section class="settings-section"><h3>Lembretes</h3><p>Os avisos aparecem com o Ritmo aberto. As notificações do navegador dependem do seu dispositivo e da permissão concedida.</p>
          <button class="button secondary" type="button" data-action="notifications"${!supported || permission === 'denied' ? ' disabled' : ''}>${icon('bell', 17)} ${alertsEnabled ? 'Desativar notificações' : 'Ativar notificações'}</button>
          ${!supported || permission === 'denied' ? `<p class="field-note">${permission === 'denied' ? 'O navegador bloqueou as notificações para este site.' : 'Notificações do sistema indisponíveis neste endereço ou navegador.'}</p>` : ''}
        </section>
        <section class="settings-section"><h3>Backup da rotina</h3><p>${storageAvailable ? 'Os dados ficam neste navegador. Use o backup para copiá-los para outro aparelho.' : 'O salvamento local está indisponível. Exporte um backup para guardar suas mudanças.'}</p>
          <div class="settings-row"><button class="button secondary" type="button" data-action="export">${icon('download', 17)} Exportar</button>
          <button class="button secondary" type="button" data-action="import">${icon('upload', 17)} Importar</button><input id="backup-file" type="file" accept="application/json,.json" hidden></div>
        </section>
        ${state.example ? '<section class="settings-section"><h3>Semana de exemplo</h3><p>Remova os blocos de exemplo que você ainda não editou.</p><button class="button danger" type="button" data-action="clear-example">Remover exemplos</button></section>' : ''}
      </div>`);
  }

  function changePage(nextPage) {
    const changed = page !== nextPage;
    page = nextPage;
    render();
    if (changed) {
      window.scrollTo(0, 0);
      main.focus({ preventScroll: true });
    }
  }

  function exportBackup() {
    const { notified, ...backup } = state;
    const url = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ritmo-backup.json';
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('Backup exportado.');
  }

  async function importBackup(file) {
    if (!file) return;
    try {
      const replacement = R.normalize(JSON.parse(await file.text()));
      if (!window.confirm('Substituir a rotina e as configurações deste navegador pelo backup?')) return;
      state = replacement;
      save();
      dialog.close();
      render();
      toast('Backup importado.');
    } catch {
      toast('Não foi possível importar. Selecione um backup válido do Ritmo.', 'close');
    }
  }

  async function notifications() {
    try {
      if (state.desktopReminders && Notification.permission === 'granted') {
        state.desktopReminders = false;
      } else {
        const permission = await Notification.requestPermission();
        state.desktopReminders = permission === 'granted';
        if (state.desktopReminders) prepareAlerts();
      }
      save();
      if (dialog.open && dialog.querySelector('#settings-form')) settingsDialog();
    } catch {
      toast('O navegador não conseguiu ativar as notificações do sistema.', 'close');
    }
  }

  function prepareAlerts() {
    if (!window.isSecureContext || !('serviceWorker' in navigator) || alertRegistration) return;
    alertRegistration = navigator.serviceWorker.register('./alerts.js').then(async (registration) => {
      if (registration.active) return registration;
      const worker = registration.installing ?? registration.waiting;
      if (!worker) return null;
      return new Promise((resolve) => {
        worker.addEventListener('statechange', () => {
          if (worker.state === 'activated') resolve(registration);
          if (worker.state === 'redundant') resolve(null);
        });
      });
    }).catch(() => null);
  }

  function checkReminders() {
    const now = new Date();
    if (R.dateKey(now) !== R.dateKey(today)) {
      if (selectedDay === R.weekday(today)) selectedDay = R.weekday(now);
      render();
    }
    const due = R.reminderDue(state, now);
    if (!due.length) return;
    const cutoff = R.dateKey(R.shift(now, -7));
    state.notified = Object.fromEntries(Object.entries(state.notified).filter(([key]) => key.split('/')[1] >= cutoff));
    for (const { task, alertId } of due) {
      state.notified[alertId] = true;
      const message = `${task.start} · ${task.title}`;
      toast(message, 'bell', true);
      if (state.desktopReminders && 'Notification' in window && Notification.permission === 'granted') {
        prepareAlerts();
        void showSystemAlert(message, alertId);
      }
    }
    save();
  }

  async function showSystemAlert(message, tag) {
    const registration = await alertRegistration;
    try {
      if (registration) await registration.showNotification('Ritmo · Lembrete', { body: message, tag });
      else new Notification('Ritmo · Lembrete', { body: message, tag });
    } catch {
      // The reminder is already visible in the planner.
    }
  }

  function deleteTask(id) {
    const task = state.tasks.find((item) => item.id === id);
    if (!task || !window.confirm(task.recurring ? 'Excluir esta tarefa de todos os dias em que ela se repete?' : 'Excluir esta tarefa?')) return;
    state.tasks = state.tasks.filter((item) => item.id !== id);
    delete state.completed[id];
    save();
    dialog.close();
    render();
    toast('Tarefa excluída.');
  }

  function clearExamples() {
    const examples = new Map(R.newState().tasks.map((task) => [task.id, JSON.stringify(task)]));
    state.tasks = state.tasks.filter((task) => {
      const untouched = examples.get(task.id) === JSON.stringify(task) && !Object.keys(state.completed[task.id] ?? {}).length;
      return !untouched;
    });
    state.example = false;
    save();
    render();
    settingsDialog();
    toast('Exemplos removidos.');
  }

  function saveTask(form) {
    const values = new FormData(form);
    const id = form.dataset.id;
    const current = state.tasks.find((task) => task.id === id);
    const title = values.get('title').trim();
    const days = values.getAll('days').map(Number);
    const start = values.get('start');
    const end = values.get('end');
    const error = form.querySelector('.form-error');
    const problem = !title ? 'Digite o nome da tarefa.' : (!days.length ? 'Selecione pelo menos um dia.' : (start === end ? 'Escolha horários de início e fim diferentes.' : ''));
    error.hidden = !problem;
    error.textContent = problem;
    if (problem) return;

    const recurring = values.has('recurring');
    const keepDate = current && !current.recurring && current.days[0] === days[0] && !R.isMissed(state, current, today);
    const task = {
      id: id || (crypto.randomUUID?.() ?? `task-${Date.now()}-${Math.random().toString(36).slice(2)}`),
      title, category: values.get('category'), energy: Number(values.get('energy')), start, end, days, recurring,
      date: recurring ? null : (keepDate ? current.date : R.dateKey(R.nextDate(days[0], new Date()))),
      notes: values.get('notes').trim(), reminder: values.get('reminder') === '' ? null : Number(values.get('reminder')),
    };
    if (current) state.tasks = state.tasks.map((item) => item.id === id ? task : item);
    else state.tasks.push(task);
    if (!days.includes(selectedDay)) selectedDay = days[0];
    save();
    dialog.close();
    render();
    checkReminders();
    toast(current ? 'Tarefa atualizada.' : 'Tarefa criada.');
  }

  function updateTaskDays(form, recurring) {
    const options = [...form.querySelectorAll('[name="days"]')];
    const currentDay = options[Number(form.dataset.day)];
    const checked = currentDay.checked ? currentDay : (options.find((input) => input.checked) ?? currentDay);
    for (const input of options) {
      input.type = recurring ? 'checkbox' : 'radio';
      input.checked = input === checked;
    }
    form.querySelector('#days-help').textContent = recurring ? 'A tarefa reaparece nos dias selecionados.'
      : 'Escolha um dia. A tarefa acontece uma vez, na próxima ocorrência desse dia.';
  }

  document.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const { action, id, date, day, index } = button.dataset;
    const chosenDay = day === undefined ? selectedDay : Number(day);
    const task = id ? state.tasks.find((item) => item.id === id) : null;

    switch (action) {
      case 'planner': changePage('planner'); break;
      case 'insights': changePage('insights'); break;
      case 'today': selectedDay = R.weekday(); view = 'daily'; render(); break;
      case 'day': selectedDay = chosenDay; view = 'daily'; render(); break;
      case 'view': view = button.dataset.view; render(); break;
      case 'new': taskDialog(null, chosenDay); break;
      case 'edit': if (task) taskDialog(task, chosenDay); break;
      case 'check':
        if (!task) break;
        state.completed[id] ??= {};
        if (R.isDone(state, id, date)) delete state.completed[id][date];
        else state.completed[id][date] = true;
        save(); render(); break;
      case 'budget': budgetDialog(); break;
      case 'settings': settingsDialog(); break;
      case 'close': dialog.close(); break;
      case 'delete': deleteTask(id); break;
      case 'clear-example': clearExamples(); break;
      case 'export': exportBackup(); break;
      case 'import': dialog.querySelector('#backup-file').click(); break;
      case 'notifications': void notifications(); break;
      case 'apply': {
        const suggestion = activeSuggestions[Number(index)];
        if (suggestion?.slot) taskDialog(null, selectedDay, suggestion.slot);
        else if (suggestion?.task) taskDialog(state.tasks.find((item) => item.id === suggestion.task), selectedDay);
        break;
      }
    }
  });

  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });

  dialog.addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.target;
    if (form.id === 'task-form') saveTask(form);
    if (form.id === 'budget-form') {
      const values = new FormData(form);
      state.budgets[selectedDay] = values.has('useDefault') ? null : Number(values.get('budget'));
      save(); dialog.close(); render(); toast('Limite atualizado.');
    }
    if (form.id === 'settings-form') {
      state.defaultBudget = Number(new FormData(form).get('defaultBudget'));
      save(); render(); settingsDialog(); toast('Limite padrão atualizado.');
    }
  });

  dialog.addEventListener('change', (event) => {
    const input = event.target;
    if (input.name === 'theme') {
      state.theme = input.value;
      applyTheme();
      save();
    }
    if (input.id === 'backup-file') {
      void importBackup(input.files[0]);
      input.value = '';
    }
    if (input.name === 'recurring') updateTaskDays(input.form, input.checked);
    if (input.name === 'energy') input.form.dataset.customEnergy = 'true';
    if (input.name === 'category' && !input.form.dataset.id && !input.form.dataset.customEnergy) {
      input.form.elements.energy.value = String(R.categories[input.value].defaultEnergy ?? 1);
    }
  });

  dialog.addEventListener('input', (event) => {
    const { form, name } = event.target;
    if (form?.id === 'budget-form' && name === 'budget') form.elements.useDefault.checked = false;
    if (form?.id === 'task-form' && (name === 'start' || name === 'end')) {
      form.querySelector('#night-note').hidden = form.elements.end.value >= form.elements.start.value;
    }
  });

  window.addEventListener('storage', (event) => {
    if (event.key !== storageKey || !event.newValue) return;
    try {
      state = R.normalize(JSON.parse(event.newValue));
      storageAvailable = true;
      render();
    } catch {
      // Keep the current routine open when another tab writes invalid data.
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) checkReminders();
  });

  render();
  if (state.desktopReminders) prepareAlerts();
  checkReminders();
  window.setInterval(checkReminders, 15000);
})();
