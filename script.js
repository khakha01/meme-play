(() => {
  const stageEnvelope = document.getElementById('stage-envelope');
  const stageQuestion = document.getElementById('stage-question');
  const stageCard = document.getElementById('stage-card');
  const stageTicket = document.getElementById('stage-ticket');

  const ynCards = document.querySelectorAll('#yn-options .yn-card');

  const envelope = document.getElementById('envelope');
  const openCardBtn = document.getElementById('open-card-btn');

  const receiverNameEl = document.getElementById('receiver-name');
  const senderNameEl = document.getElementById('sender-name');
  const ticketSenderEl = document.getElementById('ticket-sender');

  const activityCards = document.querySelectorAll('#activity-grid .option-card');
  const customNoteInput = document.getElementById('custom-note');

  const shyMessageEl = document.getElementById('shy-message');
  const maybeBtn = document.getElementById('maybe-btn');
  const confirmBtn = document.getElementById('confirm-btn');

  const summaryTimeEl = document.getElementById('summary-time');
  const summaryActivitiesEl = document.getElementById('summary-activities');
  const summaryNoteRow = document.getElementById('summary-note-row');
  const summaryNoteEl = document.getElementById('summary-note');
  const emailStatusEl = document.getElementById('email-status');
  const musicToggleBtn = document.getElementById('music-toggle-btn');
  const musicIconEl = document.getElementById('music-icon');
  const musicLabelEl = document.getElementById('music-label');

  const copyReplyBtn = document.getElementById('copy-reply-btn');
  const toastEl = document.getElementById('toast');

  const state = {
    to: 'Ngọc Sương',
    from: 'tui',
    husbandAllowed: '',
    activities: [],
    day: 'Thứ 7',
    time: 'Canh tối',
    note: '',
    maybeClicks: 0,
  };

  const shyMessages = [
    'Thôi mà, đi xíu cho vuiii, ở nhà buồn lắm 🥺',
    'Đi một chút thôi cũng được nè, tui bao trà sữa an ủi luôn 🧋✨',
    'Năn nỉ đó, cuối tuần mà không gặp bạn là héo hon luôn á 🌸',
    'Okila, vậy chọn đại một kèo nhẹ nhàng nhất đi nha! 💕',
  ];

  // 1. Read URL parameters (?to=...&from=...)
  function applyUrlParams() {
    const params = new URLSearchParams(window.location.search);
    const to = params.get('to')?.trim();
    const from = params.get('from')?.trim();

    if (to) state.to = to;
    if (from) state.from = from;

    receiverNameEl.textContent = state.to;
    senderNameEl.textContent = state.from;
    ticketSenderEl.textContent = state.from;

    if (to) {
      document.title = `Thiệp gửi ${to} ✨ - Cuối tuần đi đâu?`;
    }
  }

  // 2. Stage transitions
  function showStage(targetStage) {
    [stageEnvelope, stageQuestion, stageCard, stageTicket].forEach((stage) => {
      const isTarget = stage === targetStage;
      stage.hidden = !isTarget;
      stage.classList.toggle('active', isTarget);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openEnvelope() {
    if (envelope.classList.contains('is-open')) return;
    startGentleMusic();
    playOpenSfx();
    envelope.classList.add('is-open');
    setTimeout(() => {
      showStage(stageQuestion);
    }, 680);
  }

  // 2.5 Yes/No question before entering card
  ynCards.forEach((btn) => {
    btn.addEventListener('click', () => {
      ynCards.forEach((b) => b.classList.remove('checked'));
      btn.classList.add('checked');
      state.husbandAllowed = btn.dataset.answer;
      playPopSfx(true);

      setTimeout(() => {
        showStage(stageCard);
      }, 420);
    });
  });

  envelope.addEventListener('click', openEnvelope);
  envelope.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openEnvelope();
    }
  });
  openCardBtn.addEventListener('click', openEnvelope);

  // 3. Activity selection
  activityCards.forEach((card) => {
    card.addEventListener('click', () => {
      card.classList.toggle('selected');
      const isSelected = card.classList.contains('selected');
      playPopSfx(isSelected);
      const value = card.dataset.value;
      if (isSelected) {
        if (!state.activities.includes(value)) state.activities.push(value);
      } else {
        state.activities = state.activities.filter((item) => item !== value);
      }
    });
  });

  // 4. Playful "maybe" button
  maybeBtn.addEventListener('click', () => {
    playShySfx();
    const msg = shyMessages[state.maybeClicks % shyMessages.length];
    state.maybeClicks += 1;
    shyMessageEl.textContent = msg;
    shyMessageEl.hidden = false;
  });

  // 5. Confirm & generate ticket
  confirmBtn.addEventListener('click', () => {
    state.note = customNoteInput.value.trim();

    if (state.activities.length === 0 && !state.note) {
      showToast('Chọn ít nhất 1 kèo hoặc ghi lời nhắn nha 🌸');
      return;
    }

    summaryTimeEl.textContent = `${state.day} • ${state.time}`;
    summaryActivitiesEl.innerHTML = '';

    const chosenList =
      state.activities.length > 0 ? state.activities : ['Theo ý bạn (xem lời nhắn) ✨'];

    chosenList.forEach((act) => {
      const li = document.createElement('li');
      li.textContent = act;
      summaryActivitiesEl.appendChild(li);
    });

    if (state.note) {
      summaryNoteEl.textContent = state.note;
      summaryNoteRow.hidden = false;
    } else {
      summaryNoteRow.hidden = true;
    }

    showStage(stageTicket);
    playCelebrateSfx();
    launchConfetti();
    sendResultByEmail(chosenList);
  });

  async function sendResultByEmail(chosenList) {
    emailStatusEl.hidden = false;
    emailStatusEl.className = 'email-status sending';
    emailStatusEl.textContent = '⏳ Đang gửi kèo về mail...';

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        keepalive: true,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: 'ec4c30d4-bd89-4d11-ab83-965f27e1a0ef',
          subject: `💌 ${state.to} đã chốt kèo tối Thứ 7!`,
          from_name: state.to,
          'Người nhận': state.to,
          'Chồng cho đi chơi': state.husbandAllowed || '(Chưa chọn)',
          'Thời gian': `${state.day} • ${state.time}`,
          'Hoạt động': chosenList.join(', '),
          'Lời nhắn': state.note || '(Không có)',
        }),
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error('Send failed');
      }

      emailStatusEl.className = 'email-status sent';
      emailStatusEl.textContent = '✅ Đã gửi kết quả về mail thành công!';
    } catch {
      emailStatusEl.className = 'email-status error';
      emailStatusEl.textContent = '⚠️ Chưa gửi được tự động, bạn bấm sao chép gửi tin nhắn nha!';
    }
  }

  // 6. Copy reply message for Messenger / Zalo
  copyReplyBtn.addEventListener('click', async () => {
    const acts =
      state.activities.length > 0
        ? state.activities.join(', ')
        : 'Chưa chọn sẵn (xem lời nhắn nha)';
    const notePart = state.note ? `\n💬 Lời nhắn: ${state.note}` : '';
    const replyText =
      `Ê ${state.from} ơi, chốt kèo cuối tuần nha! 🎟️\n` +
      `📅 Thời gian: ${state.day} (${state.time})\n` +
      `✨ Mình đi: ${acts}${notePart}\n` +
      `Nhắn lại tui giờ giấc cụ thể nhé! 🌸`;

    await copyText(replyText, 'Đã sao chép! Dán gửi qua Messenger/Zalo nha 💌');
  });

  // Clipboard helper + toast
  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch {
      const temp = document.createElement('textarea');
      temp.value = text;
      document.body.appendChild(temp);
      temp.select();
      document.execCommand('copy');
      document.body.removeChild(temp);
      showToast(successMsg);
    }
  }

  let toastTimer = null;
  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2600);
  }

  // 8. Gentle pastel confetti
  function launchConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#f28ba8', '#7ec4a7', '#ffd97d', '#c5b4e3', '#ffb5a7'];
    const particles = Array.from({ length: 75 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * -canvas.height * 0.4 - 20,
      w: Math.random() * 8 + 6,
      h: Math.random() * 5 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      vx: (Math.random() - 0.5) * 3,
      vy: Math.random() * 3 + 2.2,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.14,
      opacity: 1,
    }));

    let frame = 0;
    function render() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let active = false;

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot;
        if (frame > 90) p.opacity = Math.max(0, p.opacity - 0.02);

        if (p.y < canvas.height + 20 && p.opacity > 0) {
          active = true;
          ctx.save();
          ctx.globalAlpha = p.opacity;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
      });

      frame += 1;
      if (active) {
        requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }

    requestAnimationFrame(render);
  }

  // 9. Bright, cute sparkling music-box & UI sound effects (Web Audio API)
  let audioCtx = null;
  let musicTimer = null;
  let isMusicPlaying = false;
  let hasUserStoppedMusic = false;
  let stepIndex = 0;

  // Bright, cheerful celesta/music-box melody (C5-E6) - airy & not low
  const melodyNotes = [
    783.99, 1046.50, 987.77, 1046.50, // G5 C6 B5 C6
    1318.51, 1174.66, 1046.50, null,  // E6 D6 C6
    880.00, 1046.50, 1174.66, 1318.51,// A5 C6 D6 E6
    1174.66, 1046.50, 783.99, null,   // D6 C6 G5
    698.46, 880.00, 1046.50, 1174.66, // F5 A5 C6 D6
    1046.50, 880.00, 783.99, null,    // C6 A5 G5
    783.99, 987.77, 1174.66, 1318.51, // G5 B5 D6 E6
    1174.66, 987.77, 1046.50, null,   // D6 B5 C6
  ];

  function ensureAudioCtx() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
      audioCtx.onstatechange = updateMusicUI;
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playSparkleTone(freq, { startOffset = 0, duration = 0.9, gainPeak = 0.035, type = 'sine' } = {}) {
    const ctx = ensureAudioCtx();
    if (!ctx || !freq || ctx.state !== 'running') return;
    const start = ctx.currentTime + startOffset;

    const osc = ctx.createOscillator();
    const shimmer = ctx.createOscillator();
    const shimmerGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);

    shimmer.type = 'triangle';
    shimmer.frequency.setValueAtTime(freq * 2, start);
    shimmerGain.gain.setValueAtTime(0.18, start);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3400, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(gainPeak, start + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(filter);
    shimmer.connect(shimmerGain);
    shimmerGain.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    shimmer.start(start);
    osc.stop(start + duration + 0.04);
    shimmer.stop(start + duration + 0.04);
  }

  // Cute UI sound effects
  function playOpenSfx() {
    [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
      playSparkleTone(freq, { startOffset: i * 0.075, duration: 0.45, gainPeak: 0.05 });
    });
  }

  function playPopSfx(isSelected) {
    const ctx = ensureAudioCtx();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    if (isSelected) {
      osc.frequency.setValueAtTime(540, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);
    } else {
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.08);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.06, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  function playShySfx() {
    playSparkleTone(587.33, { startOffset: 0, duration: 0.18, gainPeak: 0.045 });
    playSparkleTone(493.88, { startOffset: 0.11, duration: 0.25, gainPeak: 0.045 });
  }

  function playCelebrateSfx() {
    [523.25, 659.25, 783.99, 1046.50, 1318.51].forEach((freq, i) => {
      playSparkleTone(freq, { startOffset: i * 0.08, duration: 0.65, gainPeak: 0.055 });
    });
  }

  function updateMusicUI() {
    const active = isMusicPlaying && audioCtx && audioCtx.state === 'running';
    musicToggleBtn.classList.toggle('is-playing', active);
    musicIconEl.textContent = active ? '🎵' : '🔇';
    musicLabelEl.textContent = active ? 'Đang phát' : 'Nhạc nền';
  }

  async function startGentleMusic() {
    if (hasUserStoppedMusic) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // Blocked until first user touch on mobile
      }
    }

    if (!isMusicPlaying) {
      isMusicPlaying = true;
      musicTimer = setInterval(() => {
        if (!isMusicPlaying || !audioCtx || audioCtx.state !== 'running') return;
        const note = melodyNotes[stepIndex % melodyNotes.length];
        playSparkleTone(note, { duration: 0.95, gainPeak: 0.032 });
        stepIndex += 1;
      }, 390);
    }

    updateMusicUI();
  }

  function stopGentleMusic() {
    isMusicPlaying = false;
    hasUserStoppedMusic = true;
    clearInterval(musicTimer);
    musicTimer = null;
    updateMusicUI();
  }

  musicToggleBtn.addEventListener('click', () => {
    if (isMusicPlaying && audioCtx && audioCtx.state === 'running') {
      stopGentleMusic();
    } else {
      hasUserStoppedMusic = false;
      startGentleMusic();
    }
  });

  // Autoplay immediately on load; if mobile/browser blocks audio, unlock on first interaction anywhere
  startGentleMusic();
  const unlockAudioOnFirstTouch = async () => {
    if (!hasUserStoppedMusic) {
      await startGentleMusic();
    }
    if (audioCtx && audioCtx.state === 'running') {
      document.removeEventListener('pointerdown', unlockAudioOnFirstTouch);
      document.removeEventListener('touchstart', unlockAudioOnFirstTouch);
      document.removeEventListener('click', unlockAudioOnFirstTouch);
      document.removeEventListener('keydown', unlockAudioOnFirstTouch);
    }
  };
  document.addEventListener('pointerdown', unlockAudioOnFirstTouch, { passive: true });
  document.addEventListener('touchstart', unlockAudioOnFirstTouch, { passive: true });
  document.addEventListener('click', unlockAudioOnFirstTouch, { passive: true });
  document.addEventListener('keydown', unlockAudioOnFirstTouch, { passive: true });

  applyUrlParams();
})();
