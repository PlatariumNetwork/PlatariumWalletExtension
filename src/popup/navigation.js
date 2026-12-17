/** Screen changes and the slide between them. */
import { session } from './session.js';
import { $ } from './dom.js';

export function cleanupSlideTransitionClasses() {
  for (const container of document.querySelectorAll(
    '.scroll-region, .preferences-slide-stage, .asset-send-flow-stage, .asset-hero-stage',
  )) {
    container.classList.remove(
      'slide-transition',
      'slide-transition--left',
      'slide-transition--right',
      'slide-transition--active',
    );
  }
  for (const el of document.querySelectorAll(
    '.slide-panel--outgoing, .slide-panel--incoming, .main-nav-panel--outgoing, .main-nav-panel--incoming',
  )) {
    el.classList.remove(
      'slide-panel--outgoing',
      'slide-panel--incoming',
      'main-nav-panel--outgoing',
      'main-nav-panel--incoming',
    );
  }
}

export function cancelSlideTransition() {
  if (session.slideTransitionTimer !== null) {
    clearTimeout(session.slideTransitionTimer);
    session.slideTransitionTimer = null;
  }
  session.cleanupSlideTransitionClasses();
  session.slideTransitioning = false;
}

export function resetReceivePanelState() {
  session.receivePanelOpen = false;
  $('asset-hero-slider')?.classList.remove('asset-hero-slider--receive');
  $('asset-page-follow')?.classList.remove('asset-page-follow--receive');
  $('btn-asset-receive')?.classList.remove('home-quick-btn--active');
  $('btn-asset-receive')?.setAttribute('aria-pressed', 'false');
}

export function resetAssetFlowState() {
  session.resetReceivePanelState();
  $('send-err').textContent = '';
  session.resetSendStep?.();
  session.resetSendFlowVisual();
  $('tab-send')?.classList.add('hidden');
}

export function primeAssetFlowShell(view, { forInnerTransition = false } = {}) {
  if (!session.isAssetFlowView(view)) return;
  const flow = session.assetSendFlowEl();
  const assetPanel = $('tab-asset');
  const sendPanel = $('tab-send');
  if (!flow || !assetPanel || !sendPanel) return;

  flow.classList.remove('hidden');
  session.resetSendFlowVisual();

  if (forInnerTransition) {
    assetPanel.classList.remove('hidden');
    sendPanel.classList.remove('hidden');
    return;
  }

  if (view === 'send') {
    assetPanel.classList.add('hidden');
    sendPanel.classList.remove('hidden');
    return;
  }

  sendPanel.classList.add('hidden');
  assetPanel.classList.remove('hidden');
}

export function assetSendFlowEl() {
  return $('asset-send-flow');
}

export function resetSendFlowVisual() {
  session.assetSendFlowEl()?.classList.remove('asset-send-flow--send');
}

export function getNavIndex(view) {
  if (view === 'activity') return 1;
  if (view === 'settings') return 2;
  return 0;
}

export function getSlideDirectionFromTrigger(triggerEl) {
  if (!triggerEl || typeof triggerEl.getBoundingClientRect !== 'function') return null;
  const rect = triggerEl.getBoundingClientRect();
  if (!rect.width && !rect.height) return null;
  const centerX = rect.left + rect.width / 2;
  return centerX < window.innerWidth / 2 ? 'left' : 'right';
}

export function getSlideDirection(fromView, toView, triggerEl) {
  const fromTrigger = session.getSlideDirectionFromTrigger(triggerEl);
  if (fromTrigger) return fromTrigger;

  const fromNav = session.getNavIndex(fromView);
  const toNav = session.getNavIndex(toView);
  if (fromNav !== toNav) return toNav > fromNav ? 'right' : 'left';

  const fromRank = session.VIEW_RANK[fromView] ?? 0;
  const toRank = session.VIEW_RANK[toView] ?? 0;
  if (fromRank !== toRank) return toRank > fromRank ? 'right' : 'left';

  return null;
}

export function getSettingsSlideDirection(prevStep, nextStep, triggerEl) {
  const fromTrigger = session.getSlideDirectionFromTrigger(triggerEl);
  if (fromTrigger) return fromTrigger;
  const fromRank = session.SETTINGS_STEP_RANK[prevStep] ?? 0;
  const toRank = session.SETTINGS_STEP_RANK[nextStep] ?? 0;
  if (fromRank === toRank) return null;
  return toRank > fromRank ? 'right' : 'left';
}

export function isAssetFlowView(view) {
  return view === 'asset' || view === 'send';
}

export function resolveViewPanelEl(view) {
  switch (view) {
    case 'send':
      return $('tab-send');
    case 'asset':
      return $('tab-asset');
    case 'activity':
      return $('tab-activity');
    case 'assets':
      return $('tab-assets');
    case 'split':
      return $('tab-split');
    case 'settings':
      return $('tab-settings');
    case 'deals':
      return $('tab-deals');
    default:
      return $('tab-wallet');
  }
}

export function resolveOuterPanelEl(view) {
  return session.isAssetFlowView(view) ? $('asset-send-flow') : session.resolveViewPanelEl(view);
}

export function settingsScreenEl(step) {
  return $(`settings-screen-${step}`);
}

export function applyViewMeta(view) {
  session.currentView = view;
  $('panel-main')?.classList.toggle(
    'panel-main--home',
    view === 'wallet' || view === 'assets' || view === 'split' || view === 'activity' || view === 'asset' || view === 'send' || view === 'settings' || view === 'deals',
  );
  if (view !== 'settings' && session.settingsStep !== 'list') {
    if (session.settingsStep === 'security') session.hideSeedReveal();
    session.settingsStep = 'list';
    $('settings-screen-list')?.classList.remove('hidden');
    for (const id of ['security', 'language', 'appearance', 'accounts', 'network']) {
      $(`settings-screen-${id}`)?.classList.add('hidden');
    }
  }
  const navTab = view === 'activity' || view === 'settings' ? view : 'wallet';
  document.querySelectorAll('.nav-item').forEach((b) => {
    const active = b.dataset.tab === navTab;
    b.classList.toggle('active', active);
    b.setAttribute('aria-current', active ? 'page' : 'false');
  });
}

export function hideAllMainPanels() {
  document.querySelectorAll('.scroll-region > .tab-panel, #asset-send-flow').forEach((el) => {
    el.classList.add('hidden');
  });
}

export function finalizePanelVisibility(view) {
  session.hideAllMainPanels();

  if (session.isAssetFlowView(view)) {
    session.showAssetSendFlow(view);
  } else if (view === 'activity') {
    $('tab-activity')?.classList.remove('hidden');
  } else {
    session.resetSendFlowVisual();
    $(`tab-${view}`)?.classList.remove('hidden');
  }

  document.querySelector('.scroll-region')?.scrollTo({ top: 0, behavior: 'instant' });
}

export function runSlideTransition(containerEl, outgoingEl, incomingEl, direction, onComplete) {
  if (!containerEl || !outgoingEl || !incomingEl || !direction) {
    onComplete?.();
    return;
  }
  if (session.slideTransitioning) {
    session.cancelSlideTransition();
  }

  session.slideTransitioning = true;
  outgoingEl.classList.remove('hidden');
  incomingEl.classList.remove('hidden');
  outgoingEl.classList.add('slide-panel--outgoing');
  incomingEl.classList.add('slide-panel--incoming');
  containerEl.classList.add('slide-transition', `slide-transition--${direction}`);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      containerEl.classList.add('slide-transition--active');
    });
  });

  session.slideTransitionTimer = window.setTimeout(() => {
    session.slideTransitionTimer = null;
    outgoingEl.classList.remove('slide-panel--outgoing');
    incomingEl.classList.remove('slide-panel--incoming');
    containerEl.classList.remove(
      'slide-transition',
      'slide-transition--left',
      'slide-transition--right',
      'slide-transition--active',
    );
    session.slideTransitioning = false;
    onComplete?.();
  }, session.NAV_TRANSITION_MS);
}

export function hideAssetSendFlow() {
  const flow = session.assetSendFlowEl();
  flow?.classList.add('hidden');
  session.resetSendFlowVisual();
  $('tab-asset')?.classList.add('hidden');
  $('tab-send')?.classList.add('hidden');
}

export function showAssetSendFlow(view) {
  const flow = session.assetSendFlowEl();
  const assetPanel = $('tab-asset');
  const sendPanel = $('tab-send');
  if (!flow || !assetPanel || !sendPanel) return;

  flow.classList.remove('hidden');
  session.resetSendFlowVisual();

  if (view === 'send') {
    assetPanel.classList.add('hidden');
    sendPanel.classList.remove('hidden');
    return;
  }

  sendPanel.classList.add('hidden');
  assetPanel.classList.remove('hidden');
}

export function showSettingsStep(step, { trigger = null } = {}) {
  if (!session.SETTINGS_STEPS.includes(step)) step = 'list';
  const prev = session.settingsStep;
  if (prev === step) return;

  const outgoing = session.settingsScreenEl(prev);
  const incoming = session.settingsScreenEl(step);
  const container = document.querySelector('.preferences-slide-stage');
  const direction = session.getSettingsSlideDirection(prev, step, trigger);

  const finish = () => {
    session.settingsStep = step;
    $('settings-screen-list')?.classList.toggle('hidden', step !== 'list');
    for (const id of ['security', 'language', 'appearance', 'accounts', 'network']) {
      $(`settings-screen-${id}`)?.classList.toggle('hidden', step !== id);
    }
    if (prev === 'security' && step !== 'security') session.hideSeedReveal();
    if (step === 'security') void session.refreshSeedRevealGate();
    if (step !== 'language') session.setLocaleDropdownOpen(false);
    if (step === 'accounts') void session.prepareSettingsCreateForm();
    document.querySelector('.scroll-region')?.scrollTo({ top: 0, behavior: 'instant' });
  };

  if (direction && outgoing && incoming && container) {
    session.runSlideTransition(container, outgoing, incoming, direction, finish);
    return;
  }

  finish();
}

export function initSettingsNavigation() {
  document.querySelectorAll('[data-settings-step]').forEach((btn) => {
    btn.addEventListener('click', () => session.showSettingsStep(btn.dataset.settingsStep, { trigger: btn }));
  });
  document.querySelectorAll('[data-settings-back]').forEach((btn) => {
    btn.addEventListener('click', () => session.showSettingsStep('list', { trigger: btn }));
  });
}

export function switchView(view, options = {}) {
  const { trigger = null, slideDirection: explicitDirection = null, onSettled = null } = options;
  if (!['wallet', 'assets', 'split', 'activity', 'asset', 'send', 'settings', 'deals'].includes(view)) view = 'wallet';

  const prevView = session.currentView;
  const settle = () => {
    session.finalizePanelVisibility(view);
    onSettled?.();
  };

  if (prevView === view) {
    settle();
    return;
  }

  const slideDirection = explicitDirection ?? session.getSlideDirection(prevView, view, trigger);

  session.applyViewMeta(view);

  if (session.isAssetFlowView(prevView) && session.isAssetFlowView(view) && slideDirection) {
    session.primeAssetFlowShell(view, { forInnerTransition: true });
    const stage = document.querySelector('.asset-send-flow-stage');
    session.runSlideTransition(
      stage,
      session.resolveViewPanelEl(prevView),
      session.resolveViewPanelEl(view),
      slideDirection,
      settle,
    );
    return;
  }

  if (session.isAssetFlowView(view)) {
    session.primeAssetFlowShell(view);
  }

  const outgoing = session.resolveOuterPanelEl(prevView);
  const incoming = session.resolveOuterPanelEl(view);

  if (slideDirection && outgoing && incoming && outgoing !== incoming) {
    session.runSlideTransition(
      document.querySelector('.scroll-region'),
      outgoing,
      incoming,
      slideDirection,
      settle,
    );
    return;
  }

  settle();
}

export function switchViewSettled(view, options = {}) {
  return new Promise((resolve) => {
    session.switchView(view, { ...options, onSettled: resolve });
  });
}

export function switchTab(tab, trigger = null) {
  const overlayView = session.currentView === 'send' || session.currentView === 'asset';
  const listView = session.currentView === 'assets' || session.currentView === 'activity' || session.currentView === 'split';

  if (tab === 'activity') {
    if (session.currentView === 'activity') {
      void session.refreshActivityPage();
      return;
    }
    if (overlayView) {
      session.resetAssetFlowState();
      session.selectAsset(null);
      session.assetPageData = null;
      $('asset-hero-slider')?.style.removeProperty('height');
    }
    void session.openActivityPage(trigger);
    return;
  }

  if (tab === 'assets') {
    if (session.currentView === 'assets') {
      void session.refreshAssetsPage();
      return;
    }
    if (overlayView) {
      session.resetAssetFlowState();
      session.selectAsset(null);
      session.assetPageData = null;
      $('asset-hero-slider')?.style.removeProperty('height');
    }
    void session.openAssetsPage(trigger);
    return;
  }

  if (tab === 'wallet' && (overlayView || listView)) {
    if (session.currentView === 'send') {
      session.closeSendFlow(trigger, { home: true });
    } else if (session.currentView === 'asset') {
      session.closeAssetPage(trigger, { home: true });
    } else if (session.currentView === 'assets') {
      session.closeAssetsPage(trigger);
    } else if (session.currentView === 'split') {
      session.splitSymbol = '';
      session.switchView('wallet', { trigger });
    } else {
      session.closeActivityPage(trigger);
    }
    return;
  }

  if (overlayView && tab !== 'wallet') {
    session.resetAssetFlowState();
    session.selectAsset(null);
    session.assetPageData = null;
    $('asset-hero-slider')?.style.removeProperty('height');
    session.switchView(tab, { trigger });
    return;
  }

  session.switchView(tab, { trigger });
  if (tab === 'wallet') void session.refreshHomePage('navigate');
}
Object.assign(session, {
  cleanupSlideTransitionClasses,
  cancelSlideTransition,
  resetReceivePanelState,
  resetAssetFlowState,
  primeAssetFlowShell,
  assetSendFlowEl,
  resetSendFlowVisual,
  getNavIndex,
  getSlideDirectionFromTrigger,
  getSlideDirection,
  getSettingsSlideDirection,
  isAssetFlowView,
  resolveViewPanelEl,
  resolveOuterPanelEl,
  settingsScreenEl,
  applyViewMeta,
  hideAllMainPanels,
  finalizePanelVisibility,
  runSlideTransition,
  hideAssetSendFlow,
  showAssetSendFlow,
  showSettingsStep,
  initSettingsNavigation,
  switchView,
  switchViewSettled,
  switchTab,
});
