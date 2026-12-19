(function () {
  'use strict';

  const THEME_KEY = 'm1ku-a12-theme';
  const TAB_NAMES = ['home', 'projects', 'talk', 'contact'];
  const TAB_IDS = ['tab-home', 'tab-projects', 'tab-talk', 'tab-contact'];
  const PANEL_IDS = ['panel-home', 'panel-projects', 'panel-talk', 'panel-contact'];

  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function readStored(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (error) {
      return null;
    }
  }

  function writeStored(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (error) {
      // Browsers may disable storage (private mode, strict privacy settings).
    }
  }

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
  }

  // ---------------------------------------------------------------------------
  // Theme: follow the system until the visitor makes a manual choice, then
  // remember that choice.
  // ---------------------------------------------------------------------------
  function initTheme() {
    const toggle = document.getElementById('theme-toggle');
    const themeColor = document.getElementById('theme-color');
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const storedTheme = readStored(THEME_KEY);
    let hasManualChoice = storedTheme === 'light' || storedTheme === 'dark';

    function applyTheme(theme, persist) {
      root.dataset.theme = theme;

      if (themeColor) {
        themeColor.setAttribute('content', theme === 'dark' ? '#0f1417' : '#f7fafc');
      }

      if (toggle) {
        const label = theme === 'dark' ? '切换到浅色模式' : '切换到深色模式';
        toggle.setAttribute('aria-label', label);
        toggle.setAttribute('title', label);
      }

      if (persist) {
        hasManualChoice = true;
        writeStored(THEME_KEY, theme);
      }
    }

    let initialTheme = root.dataset.theme === 'dark' ? 'dark' : 'light';
    if (root.dataset.theme !== 'light' && root.dataset.theme !== 'dark') {
      initialTheme = hasManualChoice && storedTheme ? storedTheme : (mediaQuery.matches ? 'dark' : 'light');
    }
    applyTheme(initialTheme, false);

    if (toggle) {
      toggle.addEventListener('click', () => {
        applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true);
      });
    }

    const onSystemThemeChange = (event) => {
      if (!hasManualChoice) {
        applyTheme(event.matches ? 'dark' : 'light', false);
      }
    };

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', onSystemThemeChange);
    } else if (typeof mediaQuery.addListener === 'function') {
      mediaQuery.addListener(onSystemThemeChange);
    }
  }

  // ---------------------------------------------------------------------------
  // Tabs: the Material tabs own keyboard handling and fire `change`; this code
  // synchronises the panels and the URL hash.
  // ---------------------------------------------------------------------------
  async function initTabs() {
    const tabs = document.getElementById('main-tabs');
    if (!tabs) return;

    if (window.customElements && window.customElements.whenDefined) {
      await window.customElements.whenDefined('md-tabs');
    }
    if (tabs.updateComplete) await tabs.updateComplete;

    const panels = PANEL_IDS.map((id) => document.getElementById(id));
    let suppressChange = false;

    function readHashIndex() {
      let fragment = window.location.hash.replace(/^#/, '');
      try {
        fragment = decodeURIComponent(fragment);
      } catch (error) {
        // Keep the raw fragment when it contains malformed escapes.
      }
      return TAB_NAMES.indexOf(fragment.toLowerCase());
    }

    function syncPanels(index) {
      panels.forEach((panel, panelIndex) => {
        if (panel) panel.hidden = panelIndex !== index;
      });
    }

    function updateHash(index) {
      const name = TAB_NAMES[index];
      if (window.location.hash === '#' + name) return;

      try {
        window.history.replaceState(window.history.state, '', '#' + name);
      } catch (error) {
        // A few file:// setups deny the History API; the hash still works.
        if (window.location.hash !== '#' + name) window.location.hash = name;
      }
    }

    function selectTab(index, options) {
      const settings = options || {};
      if (index < 0 || index >= TAB_NAMES.length) return;

      if (tabs.activeTabIndex !== index) {
        suppressChange = true;
        tabs.activeTabIndex = index;
        suppressChange = false;
      }

      syncPanels(index);
      if (settings.updateHash) updateHash(index);
      if (settings.scroll) scrollToTop();
    }

    tabs.addEventListener('change', () => {
      if (suppressChange) return;
      const index = tabs.activeTabIndex;
      if (index < 0 || index >= TAB_NAMES.length) return;
      syncPanels(index);
      updateHash(index);
      scrollToTop();
    });

    window.addEventListener('hashchange', () => {
      const index = readHashIndex();
      if (index === -1) return;
      selectTab(index, { scroll: true });
    });

    let initialIndex = readHashIndex();
    if (initialIndex === -1) initialIndex = 0;

    if (tabs.activeTabIndex !== initialIndex) {
      tabs.activeTabIndex = initialIndex;
    }
    syncPanels(initialIndex);
  }

  // ---------------------------------------------------------------------------
  // BGM: always attempt playback at the start of every page load. Browsers may
  // reject sound playback until a user gesture, so the button always remains
  // available as a fallback. Playback state is intentionally not remembered.
  // ---------------------------------------------------------------------------
  function initBgm() {
    const audio = document.getElementById('bgm');
    const toggle = document.getElementById('bgm-toggle');
    if (!audio || !toggle) return;

    // Older builds stored a BGM preference; clear any leftover so it can never
    // affect playback in this version.
    try {
      window.localStorage.removeItem('m1ku-a12-bgm');
    } catch (error) {
      // Storage may be disabled (private mode, strict privacy settings).
    }

    audio.volume = 0.5;

    function setBgmUi(playing) {
      toggle.dataset.playing = String(playing);
      const label = playing ? '暂停 BGM' : '播放 BGM';
      toggle.setAttribute('aria-label', label);
      toggle.setAttribute('title', label);
    }

    function attemptPlay() {
      const attempt = audio.play();
      if (attempt && typeof attempt.catch === 'function') {
        attempt.catch(() => {
          // Autoplay policy or an undecodable file: leave the button usable.
        });
      }
    }

    audio.addEventListener('play', () => {
      setBgmUi(true);
    });

    audio.addEventListener('pause', () => {
      setBgmUi(false);
    });

    toggle.addEventListener('click', () => {
      if (audio.paused) {
        attemptPlay();
      } else {
        audio.pause();
      }
    });

    setBgmUi(!audio.paused);
    // Attempt playback on every visit. Browsers may block this until a gesture.
    attemptPlay();
  }

  // ---------------------------------------------------------------------------
  // Talk: read talk.txt live when served over HTTP(S); under file:// fall back
  // to the snapshot generated by scripts/sync-talk.mjs.
  // ---------------------------------------------------------------------------
  async function initTalk() {
    const titleElement = document.getElementById('talk-title');
    const bodyElement = document.getElementById('talk-body');
    const talkCard = document.querySelector('.talk-card');
    if (!titleElement || !bodyElement) return;

    if (talkCard) talkCard.setAttribute('aria-busy', 'true');

    let content = null;
    const canFetch = window.location.protocol === 'http:' || window.location.protocol === 'https:';

    if (canFetch && typeof window.fetch === 'function') {
      try {
        const response = await window.fetch('talk.txt', { cache: 'no-store' });
        if (response.ok) content = await response.text();
      } catch (error) {
        // Fall through to the embedded snapshot.
      }
    }

    if (content === null) {
      content = typeof window.__M1KU_TALK_SNAPSHOT__ === 'string' ? window.__M1KU_TALK_SNAPSHOT__ : '';
    }

    const normalized = String(content).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
    const lines = normalized.split('\n');
    const title = (lines.shift() || '').trim();
    const body = lines.join('\n').trim();

    titleElement.textContent = title || '碎碎念';
    bodyElement.textContent = body;
    bodyElement.hidden = body.length === 0;

    if (talkCard) talkCard.setAttribute('aria-busy', 'false');
  }

  // ---------------------------------------------------------------------------
  // The Material filled button does not forward `rel`; add it to the internal
  // anchor so the two project links get noopener/noreferrer with target=_blank.
  // ---------------------------------------------------------------------------
  async function patchProjectLinkRels() {
    const buttons = Array.from(document.querySelectorAll('md-filled-button.project-button'));
    if (buttons.length === 0) return;

    if (window.customElements && window.customElements.whenDefined) {
      await window.customElements.whenDefined('md-filled-button');
    }

    await Promise.all(buttons.map(async (button) => {
      if (button.updateComplete) await button.updateComplete;
      const anchor = button.shadowRoot && button.shadowRoot.querySelector('a[href]');
      if (anchor) {
        anchor.setAttribute('target', '_blank');
        anchor.setAttribute('rel', 'noopener noreferrer');
      }
    }));
  }

  initTheme();
  initBgm();
  initTabs().catch((error) => {
    console.error('Could not initialise tabs:', error);
  });
  initTalk().catch((error) => {
    console.error('Could not load talk.txt:', error);
  });
  patchProjectLinkRels().catch((error) => {
    console.error('Could not prepare project links:', error);
  });
})();
