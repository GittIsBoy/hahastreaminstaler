(() => {
  // Interactive overlay deck preview (simulates live updates)
  const INITIAL_STATES = {
    mlbb: {
      gameTag: 'MLBB',
      player: 'Raka',
      rank: 'Mythical Glory',
      emblem: './assets/mythical-glory.webp',
      value: 62,
      unit: 'bintang',
      goal: 100,
      goalLabel: 'Menuju Mythical Immortal',
      wins: 5,
      losses: 2,
      streak: 3,
      winStep: 1,
      lossStep: 1,
    },
    valorant: {
      gameTag: 'VAL',
      player: 'Raka#ID1',
      rank: 'Ascendant II',
      emblem: './assets/ascendant-2.png',
      value: 68,
      unit: 'RR',
      goal: 100,
      goalLabel: 'Menuju Ascendant III',
      wins: 4,
      losses: 2,
      streak: 2,
      winStep: 21,
      lossStep: 17,
    },
  };

  let activeGame = 'mlbb';
  let states = structuredClone(INITIAL_STATES);
  let deltaTimer = null;
  let flashTimer = null;

  const card = document.getElementById('overlay-card');
  const tabs = Array.from(document.querySelectorAll('.deck-tab'));
  const elEmblem = document.getElementById('preview-emblem');
  const elPlayer = document.getElementById('preview-player');
  const elTag = document.getElementById('preview-game-tag');
  const elRank = document.getElementById('preview-rank');
  const elValue = document.getElementById('preview-value');
  const elUnit = document.getElementById('preview-unit');
  const elDelta = document.getElementById('preview-delta');
  const elGoalLeft = document.getElementById('preview-goal-left');
  const elGoalRight = document.getElementById('preview-goal-right');
  const elBar = document.getElementById('preview-progress-bar');
  const elRecord = document.getElementById('preview-record');
  const elWr = document.getElementById('preview-wr');
  const elStreak = document.getElementById('preview-streak');

  function render() {
    const s = states[activeGame];
    card.dataset.game = activeGame;
    elEmblem.src = s.emblem;
    elEmblem.alt = `Emblem ${s.rank}`;
    elPlayer.textContent = s.player;
    elTag.textContent = s.gameTag;
    elRank.textContent = s.rank;
    elValue.textContent = String(s.value);
    elUnit.textContent = s.unit;
    elGoalLeft.textContent = s.goalLabel;
    elGoalRight.textContent = `${s.value} / ${s.goal}`;

    const ratio = Math.max(0, Math.min(1, s.value / s.goal));
    elBar.style.transform = `scaleX(${ratio})`;

    const total = s.wins + s.losses;
    const wr = total > 0 ? Math.round((s.wins / total) * 100) : 0;
    elRecord.textContent = `${s.wins}W · ${s.losses}L`;
    elWr.textContent = `${wr}%`;

    if (s.streak > 0) {
      elStreak.textContent = `${s.streak}W`;
      elStreak.className = 'stat-v is-win';
    } else if (s.streak < 0) {
      elStreak.textContent = `${Math.abs(s.streak)}L`;
      elStreak.className = 'stat-v is-loss';
    } else {
      elStreak.textContent = '0';
      elStreak.className = 'stat-v';
    }

    tabs.forEach((tab) => {
      const selected = tab.dataset.game === activeGame;
      tab.classList.toggle('is-active', selected);
      tab.setAttribute('aria-selected', String(selected));
    });
  }

  function showFeedback(outcome, delta) {
    window.clearTimeout(deltaTimer);
    window.clearTimeout(flashTimer);

    const sign = delta > 0 ? '+' : '';
    const unit = states[activeGame].unit === 'RR' ? ' RR' : '★';
    elDelta.textContent = `${sign}${delta}${unit}`;
    elDelta.className = `overlay-delta mono show ${outcome === 'win' ? 'is-win' : 'is-loss'}`;

    card.classList.remove('flash-win', 'flash-loss');
    void card.offsetWidth;
    card.classList.add(outcome === 'win' ? 'flash-win' : 'flash-loss');

    deltaTimer = window.setTimeout(() => {
      elDelta.classList.remove('show');
    }, 1300);
    flashTimer = window.setTimeout(() => {
      card.classList.remove('flash-win', 'flash-loss');
    }, 700);
  }

  function applyOutcome(outcome) {
    const s = states[activeGame];
    if (outcome === 'win') {
      s.wins += 1;
      s.value = activeGame === 'valorant'
        ? Math.min(100, s.value + s.winStep)
        : s.value + s.winStep;
      s.streak = s.streak >= 0 ? s.streak + 1 : 1;
      if (activeGame === 'valorant' && s.value >= 100) {
        s.rank = 'Immortal I';
        s.emblem = './assets/immortal-3.png';
        s.goalLabel = 'Rank Immortal tercapai';
      }
      render();
      showFeedback('win', s.winStep);
    } else {
      s.losses += 1;
      s.value = Math.max(0, s.value - s.lossStep);
      s.streak = s.streak <= 0 ? s.streak - 1 : -1;
      if (activeGame === 'valorant' && s.value < 100) {
        s.rank = 'Ascendant II';
        s.emblem = './assets/ascendant-2.png';
        s.goalLabel = 'Menuju Ascendant III';
      }
      render();
      showFeedback('loss', -s.lossStep);
    }
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      activeGame = tab.dataset.game;
      render();
    });
  });

  document.getElementById('sim-win')?.addEventListener('click', () => applyOutcome('win'));
  document.getElementById('sim-loss')?.addEventListener('click', () => applyOutcome('loss'));
  document.getElementById('sim-reset')?.addEventListener('click', () => {
    states[activeGame] = structuredClone(INITIAL_STATES[activeGame]);
    elDelta.classList.remove('show');
    render();
  });

  render();
})();
