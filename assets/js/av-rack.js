(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const shelf = $('#mixtape-shelf-row');
  if (!shelf) return;

  const titleDisplay = $('#deck-tape-title');
  const cassetteBody = $('#cassette-body');
  const deckTapeBand = $('#deck-tape-band');
  const deckLabelPaper = $('#deck-label-paper');
  const deckSideMark = $('#deck-side-mark');
  const loadedBadge = $('#loaded-tape-badge');
  const elapsedDisplay = $('#time-elapsed');
  const remainingDisplay = $('#time-remaining');
  const playButton = $('#btn-play');
  const playIcon = $('#play-icon');
  const playLabel = $('#play-label');
  const volumeSlider = $('#volume-slider');
  const leftSpool = $('#spool-left');
  const rightSpool = $('#spool-right');
  const leftNeedle = $('#vu-needle-l');
  const rightNeedle = $('#vu-needle-r');

  let currentTape = null;
  let audio = null;
  let state = 'stopped';
  let animationFrame = 0;
  let lastUiUpdate = 0;
  let seekHoldTimer = 0;
  let seekFrame = 0;
  let seekDirection = 0;
  let seekHeld = false;
  let seekStarted = false;
  let seekLastFrame = 0;

  const formatTime = value => {
    if (!Number.isFinite(value) || value < 0) value = 0;
    const seconds = Math.floor(value);
    return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  };

  function setBadge(message) {
    if (loadedBadge) loadedBadge.textContent = message;
  }

  function setTransport(nextState) {
    state = nextState;
    const playing = state === 'playing';
    if (playButton) {
      playButton.classList.toggle('is-latched', playing);
      playButton.classList.toggle('mech-key-accent', playing);
      playButton.setAttribute('aria-pressed', String(playing));
    }
    if (playIcon) playIcon.textContent = playing ? 'pause' : 'play_arrow';
    if (playLabel) playLabel.textContent = playing ? 'PAUSE' : 'PLAY';
    [leftSpool, rightSpool].forEach(spool => spool?.classList.toggle('is-spinning', playing));
    if (!playing) {
      leftNeedle?.style.setProperty('transform', 'rotate(-42deg)');
      rightNeedle?.style.setProperty('transform', 'rotate(-42deg)');
      cancelAnimationFrame(animationFrame);
    } else {
      animateMeters();
    }
    updateTime();
  }

  function updateTime() {
    if (!audio) {
      if (elapsedDisplay) elapsedDisplay.textContent = '00:00';
      if (remainingDisplay) remainingDisplay.textContent = '--:--';
      return;
    }
    if (elapsedDisplay) elapsedDisplay.textContent = formatTime(audio.currentTime);
    if (remainingDisplay) {
      remainingDisplay.textContent = Number.isFinite(audio.duration)
        ? `-${formatTime(Math.max(0, audio.duration - audio.currentTime))}`
        : '--:--';
    }
  }

  function animateMeters(timestamp = 0) {
    if (state !== 'playing') return;
    if (timestamp - lastUiUpdate > 70) {
      lastUiUpdate = timestamp;
      const level = 0.35 + Math.random() * 0.65;
      const left = -42 + level * 66;
      const right = -42 + (0.25 + Math.random() * 0.75) * 66;
      leftNeedle?.style.setProperty('transform', `rotate(${left}deg)`);
      rightNeedle?.style.setProperty('transform', `rotate(${right}deg)`);
      updateTime();
    }
    animationFrame = requestAnimationFrame(animateMeters);
  }

  function sizeShelfCases() {
    const cassette = $('#cassette-body');
    if (!cassette) return;
    const height = Math.round(cassette.getBoundingClientRect().height);
    if (height > 0) $$('.cassette-case', shelf).forEach(item => item.style.height = `${height}px`);
  }

  const palettes = [
    { color: '#ff2a85', ink: '#160611' },
    { color: '#ffe600', ink: '#171400' },
    { color: '#00e5ff', ink: '#031216' },
    { color: '#39ff14', ink: '#071504' },
    { color: '#ff6b00', ink: '#1b0b00' },
    { color: '#ffffff', ink: '#111820' }
  ];

  function fitSpineTitles() {
    $$('.spine-text', shelf).forEach(spine => {
      let size = 17;
      spine.style.fontSize = `${size}px`;
      while (size > 9 && spine.scrollWidth > spine.clientWidth + 1) {
        size -= 0.5;
        spine.style.fontSize = `${size}px`;
      }
    });
  }

  function decorateCases() {
    $$('.cassette-case', shelf).forEach((button, index) => {
      const palette = palettes[index % palettes.length];
      button.dataset.caseColor = palette.color;
      button.dataset.caseInk = palette.ink;
      button.style.setProperty('--tape-color', palette.color);
      button.style.setProperty('--tape-ink', palette.ink);
      const bandEl = $('.tape-case-band', button);
      const shellEl = $('.tape-case-shell', button);
      const footEl = $('.tape-case-foot', button);
      const spine = $('.spine-text', button);
      if (bandEl) bandEl.style.background = palette.color;
      if (shellEl) shellEl.style.background = `linear-gradient(90deg,rgba(255,255,255,.25),rgba(16,20,28,.9) 14%,rgba(16,20,28,.9) 86%,rgba(255,255,255,.18)),${palette.color}`;
      if (footEl) { footEl.style.background = palette.color; footEl.style.color = palette.ink; }
      if (spine) { spine.style.color = '#f5f7fb'; spine.style.textShadow = '0 1px 2px #000'; }
      button.addEventListener('click', () => selectTape(button));
    });
    sizeShelfCases();
    requestAnimationFrame(fitSpineTitles);
  }

  let motionToken = 0;
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

  function animateDoor(open) {
    const door = $('#cassette-door');
    if (!door) return Promise.resolve();
    door.classList.toggle('is-open', open);
    door.setAttribute('aria-expanded', String(open));
    return wait(320);
  }

  function makeCassetteMotionClone(rect, width, height) {
    // Animate a copy of the actual labelled cassette, never the upright plastic case.
    const ghost = cassetteBody.cloneNode(true);
    ghost.removeAttribute('id');
    ghost.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
    ghost.classList.remove('is-empty', 'is-loading', 'is-ejected');
    ghost.setAttribute('aria-hidden', 'true');
    Object.assign(ghost.style, {
      position: 'fixed', left: `${rect.left}px`, top: `${rect.top}px`,
      width: `${width}px`, height: `${height}px`, maxWidth: 'none',
      margin: '0', zIndex: '99999', pointerEvents: 'none',
      transformOrigin: 'center center', willChange: 'transform, opacity',
      transition: 'none', opacity: '1'
    });
    document.body.appendChild(ghost);
    return ghost;
  }

  async function animateTapeIntoDeck(button) {
    if (!cassetteBody || !button || !button.isConnected) return;
    const token = ++motionToken;
    await animateDoor(true);
    if (token !== motionToken) return;
    const shelfRect = button.getBoundingClientRect();
    const target = cassetteBody.getBoundingClientRect();
    if (!shelfRect.width || !shelfRect.height || !target.width || !target.height || !cassetteBody.animate) return;

    // Start just below the selected spine, with the cassette label facing forward.
    const startWidth = Math.min(250, Math.max(170, target.width * .62));
    const startHeight = startWidth * .635;
    const startRect = {
      left: shelfRect.left + shelfRect.width / 2 - startWidth / 2,
      top: shelfRect.bottom - startHeight * .32,
      width: startWidth, height: startHeight
    };
    const ghost = makeCassetteMotionClone(startRect, startWidth, startHeight);
    cassetteBody.classList.add('is-loading');
    const dx = target.left + target.width / 2 - (startRect.left + startWidth / 2);
    const dy = target.top + target.height / 2 - (startRect.top + startHeight / 2);
    const scaleX = target.width / startWidth;
    const scaleY = target.height / startHeight;

    try {
      await ghost.animate([
        { transform: 'translate3d(0,-12px,0) scale(.94)', filter: 'brightness(1)' , offset: 0 },
        { transform: `translate3d(${dx * .12}px,${dy * .42}px,0) scale(${.94 + (scaleX - .94) * .42},${.94 + (scaleY - .94) * .42})`, filter: 'brightness(1.08)', offset: .42 },
        { transform: `translate3d(${dx}px,${dy}px,0) scale(${scaleX},${scaleY})`, filter: 'brightness(1)', offset: 1 }
      ], { duration: 820, easing: 'cubic-bezier(.32,.02,.22,1)', fill: 'forwards' }).finished;
    } catch (_) { /* animation may be interrupted by a newer selection */ }
    if (token !== motionToken) { ghost.remove(); return; }
    ghost.remove();
    cassetteBody.classList.remove('is-loading');
    cassetteBody.animate([
      { transform: 'translateY(-4px) scale(1.01)' },
      { transform: 'translateY(1px) scale(.998)' },
      { transform: 'translateY(0) scale(1)' }
    ], { duration: 210, easing: 'cubic-bezier(.2,.8,.25,1)' });
    await wait(80);
    if (token === motionToken) await animateDoor(false);
  }

  async function animateTapeOutOfDeck(button) {
    if (!cassetteBody || !button || !button.isConnected) return;
    const token = ++motionToken;
    const from = cassetteBody.getBoundingClientRect();
    const shelfRect = button.getBoundingClientRect();
    if (!from.width || !from.height || !shelfRect.width || !shelfRect.height || !cassetteBody.animate) return;

    await animateDoor(true);
    if (token !== motionToken) return;
    const ghost = makeCassetteMotionClone(from, from.width, from.height);
    cassetteBody.classList.add('is-loading');
    const endWidth = Math.min(250, Math.max(170, from.width * .62));
    const endHeight = endWidth * .635;
    const endRect = {
      left: shelfRect.left + shelfRect.width / 2 - endWidth / 2,
      top: shelfRect.bottom - endHeight * .32,
      width: endWidth, height: endHeight
    };
    const dx = endRect.left + endWidth / 2 - (from.left + from.width / 2);
    const dy = endRect.top + endHeight / 2 - (from.top + from.height / 2);
    const scaleX = endWidth / from.width;
    const scaleY = endHeight / from.height;

    try {
      await ghost.animate([
        { transform: 'translate3d(0,0,0) scale(1)', filter: 'brightness(1)' , offset: 0 },
        { transform: `translate3d(${dx * .12}px,${dy * .58}px,0) scale(${1 + (scaleX - 1) * .58},${1 + (scaleY - 1) * .58})`, filter: 'brightness(1.08)', offset: .58 },
        { transform: `translate3d(${dx}px,${dy}px,0) scale(${scaleX},${scaleY})`, filter: 'brightness(1)', offset: 1 }
      ], { duration: 820, easing: 'cubic-bezier(.32,.02,.22,1)', fill: 'forwards' }).finished;
    } catch (_) { /* animation may be interrupted */ }
    if (token !== motionToken) { ghost.remove(); return; }
    ghost.remove();
    cassetteBody.classList.remove('is-loading');
    await wait(80);
    if (token === motionToken) await animateDoor(false);
  }

  function selectTape(button) {
    const title = button.dataset.tapeTitle?.trim() || 'Untitled mixtape';
    const url = button.dataset.tapeUrl?.trim() || '';
    stopAudio(true);
    animateTapeIntoDeck(button);
    currentTape = { title, url, button };
    $$('.cassette-case', shelf).forEach(item => {
      const selected = item === button;
      item.classList.toggle('is-loaded', selected);
      item.setAttribute('aria-pressed', String(selected));
    });
    cassetteBody?.classList.remove('is-empty');
    const tapeColor = button.dataset.caseColor || '#ff2a85';
    const tapeInk = button.dataset.caseInk || '#160611';
    cassetteBody?.style.setProperty('--loaded-tape-color', tapeColor);
    cassetteBody?.style.setProperty('--loaded-tape-ink', tapeInk);
    if (titleDisplay) titleDisplay.textContent = title;
    if (deckTapeBand) { deckTapeBand.style.background = tapeColor; deckTapeBand.style.color = tapeInk; }
    if (deckLabelPaper) { deckLabelPaper.style.background = tapeColor; deckLabelPaper.style.color = tapeInk; }
    if (deckSideMark) { deckSideMark.style.background = tapeColor; deckSideMark.style.color = tapeInk; }
    if (url) {
      audio = new Audio();
      audio.preload = 'metadata';
      audio.volume = Number(volumeSlider?.value ?? 68) / 100;
      audio.addEventListener('loadedmetadata', updateTime);
      audio.addEventListener('durationchange', updateTime);
      audio.addEventListener('timeupdate', updateTime);
      audio.addEventListener('play', () => { setTransport('playing'); setBadge(`PLAYING: ${title}`); });
      audio.addEventListener('pause', () => { if (state === 'playing') setTransport('paused'); });
      audio.addEventListener('ended', () => { setTransport('stopped'); setBadge(`FINISHED: ${title}`); });
      audio.addEventListener('error', () => {
        setTransport('stopped');
        const code = audio?.error?.code;
        const reason = ({ 1: 'loading aborted', 2: 'network error', 3: 'unsupported audio format', 4: 'file not found or unsupported format' })[code] || 'audio could not be loaded';
        setBadge(`AUDIO ERROR: ${reason.toUpperCase()}`);
      });
      audio.src = url;
      audio.load();
      setBadge(`LOADED: ${title}`);
    } else {
      audio = null;
      setBadge(`ADD MP3 URL: ${title}`);
    }
    setTransport('stopped');
  }

  function stopAudio(resetPosition = true) {
    if (audio) {
      audio.pause();
      if (resetPosition) {
        try { audio.currentTime = 0; } catch (_) { /* metadata may not be ready */ }
      }
    }
    setTransport('stopped');
  }

  async function playPause() {
    if (!currentTape) {
      setBadge('SELECT A TAPE FIRST');
      return;
    }
    if (!currentTape.url || !audio) {
      setBadge(`ADD MP3 URL: ${currentTape.title}`);
      return;
    }
    if (!audio.paused) {
      audio.pause();
      setTransport('paused');
      setBadge(`PAUSED: ${currentTape.title}`);
      return;
    }
    try {
      await audio.play();
      setTransport('playing');
      setBadge(`PLAYING: ${currentTape.title}`);
    } catch (error) {
      setTransport('stopped');
      setBadge(error?.name === 'NotAllowedError' ? 'PRESS PLAY TO START AUDIO' : 'UNABLE TO PLAY THIS MP3');
      console.error('Mixtape playback failed:', error);
    }
  }

  $('#btn-play')?.addEventListener('click', playPause);
  $('#btn-stop')?.addEventListener('click', () => {
    stopAudio(true);
    if (currentTape) setBadge(`STOPPED: ${currentTape.title}`);
  });
  $('#btn-eject')?.addEventListener('click', async () => {
    if (!currentTape) {
      await animateDoor(false);
      setBadge('NO TAPE LOADED');
      return;
    }
    const ejectedTape = currentTape;
    stopAudio(true);
    audio?.removeAttribute('src');
    audio?.load();
    audio = null;
    await animateTapeOutOfDeck(ejectedTape.button);
    if (currentTape !== ejectedTape) return;
    currentTape = null;
    $$('.cassette-case', shelf).forEach(item => {
      item.classList.remove('is-loaded');
      item.setAttribute('aria-pressed', 'false');
    });
    cassetteBody?.classList.add('is-empty');
    cassetteBody?.style.removeProperty('--loaded-tape-color');
    cassetteBody?.style.removeProperty('--loaded-tape-ink');
    if (titleDisplay) titleDisplay.textContent = '';
    if (deckTapeBand) { deckTapeBand.style.removeProperty('background'); deckTapeBand.style.removeProperty('color'); }
    if (deckLabelPaper) { deckLabelPaper.style.removeProperty('background'); deckLabelPaper.style.removeProperty('color'); }
    if (deckSideMark) { deckSideMark.style.removeProperty('background'); deckSideMark.style.removeProperty('color'); }
    setBadge('NO TAPE LOADED');
    updateTime();
  });

  function stopSeeking() {
    clearTimeout(seekHoldTimer);
    cancelAnimationFrame(seekFrame);
    if (!seekStarted && audio && Number.isFinite(audio.currentTime)) {
      audio.currentTime = Math.max(0, Math.min(Number.isFinite(audio.duration) ? audio.duration : Infinity, audio.currentTime + seekDirection * 15));
    }
    if (seekStarted && audio) {
      audio.playbackRate = 1;
      if (seekDirection < 0 && !audio.paused) audio.pause();
      if (seekDirection < 0 && seekWasPlaying) audio.play().catch(() => {});
      setBadge(`LOADED: ${currentTape?.title || ''}`);
    }
    seekDirection = 0;
    seekHeld = false;
    seekStarted = false;
    seekLastFrame = 0;
    seekWasPlaying = false;
  }

  let seekWasPlaying = false;
  function scrubFrame(timestamp) {
    if (!seekHeld || !audio || !seekStarted) return;
    if (seekDirection < 0) {
      if (!seekLastFrame) seekLastFrame = timestamp;
      const delta = Math.min(80, timestamp - seekLastFrame) / 1000;
      seekLastFrame = timestamp;
      audio.currentTime = Math.max(0, audio.currentTime - delta * 3);
    }
    updateTime();
    seekFrame = requestAnimationFrame(scrubFrame);
  }

  function beginSeeking(button, direction) {
    if (!audio || !currentTape) return;
    stopSeeking();
    seekDirection = direction;
    seekHeld = true;
    seekStarted = false;
    seekWasPlaying = !audio.paused;
    button.setPointerCapture?.(eventPointerId(button));
    seekHoldTimer = setTimeout(() => {
      if (!seekHeld || !audio) return;
      seekStarted = true;
      if (direction > 0) {
        audio.playbackRate = 3;
        if (audio.paused) audio.play().catch(() => {});
      } else {
        if (seekWasPlaying) audio.pause();
        seekLastFrame = 0;
        seekFrame = requestAnimationFrame(scrubFrame);
      }
      setBadge(direction < 0 ? `REWIND 3X: ${currentTape.title}` : `FAST FORWARD 3X: ${currentTape.title}`);
    }, 240);
  }

  function eventPointerId(button) { return button.__bwPointerId ?? 1; }
  function bindSeek(selector, direction) {
    const button = $(selector);
    if (!button) return;
    button.addEventListener('pointerdown', event => {
      button.__bwPointerId = event.pointerId;
      beginSeeking(button, direction);
    });
    button.addEventListener('pointerup', stopSeeking);
    button.addEventListener('pointercancel', stopSeeking);
    button.addEventListener('lostpointercapture', stopSeeking);
    button.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (audio) audio.currentTime = Math.max(0, Math.min(Number.isFinite(audio.duration) ? audio.duration : Infinity, audio.currentTime + direction * 15));
      }
    });
    button.addEventListener('click', event => event.preventDefault());
  }
  bindSeek('#btn-rew', -1);
  bindSeek('#btn-ff', 1);
  volumeSlider?.addEventListener('input', () => {
    if (audio) audio.volume = Number(volumeSlider.value) / 100;
  });

  $('#cassette-door')?.addEventListener('click', event => {
    const door = event.currentTarget;
    const open = door.classList.toggle('is-open');
    door.setAttribute('aria-expanded', String(open));
  });

  window.addEventListener('resize', () => { sizeShelfCases(); fitSpineTitles(); });
  if (document.fonts?.ready) document.fonts.ready.then(() => { sizeShelfCases(); fitSpineTitles(); });
  decorateCases();
  updateTime();
})();
