import { MODULES, getModule, getScenario, inferScenario, getQuickStarts } from './modules/planner.js';
import { evaluateSafety } from './modules/safety.js';
import { simulateFlood } from './modules/simulator.js';
import { listSessions, saveSession, clearSessions } from './modules/storage.js';
import { startCamera, stopCamera, captureFrame, readImageFile } from './modules/media.js';
import { listEvidence, addEvidence, deleteEvidence, clearEvidence, exportEvidence } from './modules/evidence.js';
import { speechRecognitionAvailable, startSpeechRecognition, speak, stopSpeaking } from './modules/speech.js';

const app = document.querySelector('#app');
const state = {
  activeModule: 'repair',
  scenario: null,
  currentStep: 0,
  tireParkingConfirmed: false,
  completed: new Set(),
  cameraStream: null,
  imageDataUrl: '',
  imageLabel: '',
  prompt: '',
  assistantResult: '',
  assistantStatus: 'idle',
  safetyResult: null,
  speechRecognition: null,
  promptRecognition: null,
  isListening: false,
  captionText: '',
  speechNotice: '',
  phraseText: 'Hello. How can I help you?',
  showHistory: false,
  largeText: false,
  sessions: listSessions(),
  learnTab: 'ripple',
  ripple: simulateFlood({ rainfall: 52, drainage: 48, barrier: 40 }),
  force: 60,
  friction: 25,
  selectedEvent: 0,
  selectedObject: 'vehicle',
  selectedIntent: 'understand',
  evidence: listEvidence(),
  toast: ''
};

const escapeHtml = (value) => String(value ?? '').replace(/[&<>\"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;', "'": '&#39;'
}[char]));

const icon = (name) => {
  const icons = {
    camera: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7.5h3l1.5-2h7l1.5 2h3A1.5 1.5 0 0 1 21.5 9v9a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 18V9A1.5 1.5 0 0 1 4 7.5Z"/><circle cx="12" cy="13" r="3.5"/></svg>',
    mic: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="2.5" width="6" height="12" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.5m-4 0h8"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4.5 4.5L19 7"/></svg>',
    shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 20 6v5c0 5-3.4 8.3-8 10-4.6-1.7-8-5-8-10V6l8-3Z"/><path d="m8.5 12 2.2 2.2 4.8-5"/></svg>',
    upload: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3m-4 4 4-4 4 4M4 16v4h16v-4"/></svg>',
    volume: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6l-5 4H4Zm12-1a5 5 0 0 1 0 6m2.5-8.5a9 9 0 0 1 0 11"/></svg>'
  };
  return icons[name] || '';
};

function moduleButton(item) {
  const active = state.activeModule === item.id;
  return `<button class="module-link ${active ? 'active' : ''}" data-module="${item.id}" aria-current="${active ? 'page' : 'false'}">
    <span class="module-glyph">${item.icon}</span><span class="module-link-copy"><b>${item.label}</b><small>${item.description}</small></span>
    ${active ? '<span class="module-active-dot"></span>' : ''}
  </button>`;
}

function renderSidebar() {
  return `<aside class="sidebar">
    <div class="brand-lockup"><div class="brand-mark">S</div><div><b>SPECS</b><small>FIELD ASSISTANT</small></div></div>
    <div class="sidebar-label">CAPABILITIES</div>
    <nav class="module-nav" aria-label="SPECS capabilities">${MODULES.map(moduleButton).join('')}</nav>
    <div class="sidebar-bottom">
      <div class="privacy-chip"><span class="privacy-dot"></span><div><b>Private by default</b><small>Camera stays off until you ask</small></div></div>
      <div class="sidebar-version"><span>Prototype 0.1.0</span><span>Local mode</span></div>
    </div>
  </aside>`;
}

function renderTopbar() {
  return `<header class="topbar">
    <div class="breadcrumbs"><span>Workspace</span><span class="crumb-sep">/</span><b>${escapeHtml(getModule(state.activeModule).label)}</b></div>
    <div class="topbar-actions">
      <a class="topbar-button" href="/home.html">Home checklist</a>
      <span class="model-status"><span class="status-dot"></span><span>Local guided mode</span></span>
      <button class="icon-button ${state.largeText ? 'selected' : ''}" data-action="toggle-large-text" aria-label="Toggle larger text" title="Larger text">Aa</button>
      <button class="topbar-button" data-action="toggle-history">${icon('check')} <span>My sessions</span></button>
    </div>
  </header>`;
}

function renderHero() {
  const item = getModule(state.activeModule);
  const headlines = {
    communicate: ['Make communication easier.', 'Captions, clear language and a phrase board.'],
    repair: ['Let’s fix the right thing.', 'Practical guidance, with safety before the first step.'],
    everyday: ['Make everyday work lighter.', 'Small, clear steps for the things that keep life moving.'],
    companion: ['Care starts with noticing.', 'Build routines and know when to call a professional.'],
    inspect: ['See it. Record it. Escalate it.', 'Capture useful evidence without guessing at causes.'],
    learn: ['Understand what you cannot see.', 'Explore causes, forces and consequences in a living model.']
  };
  const [title, subtitle] = headlines[item.id];
  return `<section class="hero-row">
    <div><div class="eyebrow"><span class="eyebrow-line"></span> REAL-WORLD INTELLIGENCE <span class="eyebrow-number">0${MODULES.findIndex((x) => x.id === item.id) + 1}</span></div>
      <h1>${title}</h1><p>${subtitle}</p></div>
    <div class="hero-note"><span class="hero-note-icon">✳</span><span>Observe <i>→</i> Understand <i>→</i> Do</span></div>
  </section>`;
}

function renderObjectFirstPanel() {
  const objects = [
    { id: 'vehicle', label: 'Vehicle / tire', icon: '◈' },
    { id: 'appliance', label: 'Appliance', icon: '▣' },
    { id: 'pet', label: 'Pet', icon: '♡' },
    { id: 'home', label: 'Home issue', icon: '⌂' },
    { id: 'other', label: 'Something else', icon: '＋' }
  ];
  const intents = [
    { id: 'understand', label: 'Understand' },
    { id: 'repair', label: 'Repair' },
    { id: 'document', label: 'Document' },
    { id: 'care', label: 'Care' }
  ];
  return `<section class="panel object-first-panel">
    <div class="panel-heading"><div><span class="section-kicker">OBJECT-FIRST · INSPIRED BY CONTROLANYTHING</span><h2>Start with what you’re looking at.</h2></div><span class="privacy-tag">USER SELECTED</span></div>
    <p class="microcopy">Choose the object and the kind of help you want. This is a manual selection, not automatic object recognition.</p>
    <div class="object-choice-grid">${objects.map((item) => `<button class="object-choice ${state.selectedObject === item.id ? 'selected' : ''}" data-object="${item.id}" aria-pressed="${state.selectedObject === item.id}"><span>${item.icon}</span><b>${item.label}</b></button>`).join('')}</div>
    <div class="intent-row"><span class="field-label">WHAT SHOULD SPECS HELP YOU DO?</span>${intents.map((item) => `<button class="intent-chip ${state.selectedIntent === item.id ? 'selected' : ''}" data-intent="${item.id}" aria-pressed="${state.selectedIntent === item.id}">${item.label}</button>`).join('')}</div>
  </section>`;
}

function renderEvidencePanel() {
  const rows = state.evidence.map((item) => `<article class="evidence-row">
    <div class="evidence-row-top"><span class="evidence-kind ${item.kind}">${escapeHtml(item.kind)}</span><time>${escapeHtml(new Date(item.createdAt).toLocaleString())}</time><button class="text-button" data-evidence-delete="${escapeHtml(item.id)}" aria-label="Delete evidence record">Delete</button></div>
    <b>${escapeHtml(item.objectLabel)}</b><p>${escapeHtml(item.note)}</p>
    <small>${item.sourceFrameAvailable ? 'A frame was available when this note was created; the image itself was not saved.' : 'Text-only record.'}${item.kind === 'hypothesis' ? ' Hypothesis is unverified.' : ''}</small>
  </article>`).join('');
  return `<section class="panel evidence-panel"><div class="panel-heading"><div><span class="section-kicker">PUNCHWALK-INSPIRED · LOCAL EVIDENCE LEDGER</span><h2>Record what you actually observed.</h2></div><span class="privacy-tag">DEVICE ONLY</span></div>
    <p class="microcopy">Keep direct observations separate from hypotheses. SPECS stores your note and timestamp, not the photo, video or transcript.</p>
    <form id="evidence-form" class="evidence-form">
      <label class="field-label" for="evidence-object">OBJECT OR LOCATION</label><input id="evidence-object" maxlength="80" placeholder="e.g. kitchen sink, bicycle rear wheel" value="${escapeHtml(state.selectedObject === 'vehicle' ? 'Vehicle / tire' : state.selectedObject === 'appliance' ? 'Appliance' : state.selectedObject === 'pet' ? 'Pet' : state.selectedObject === 'home' ? 'Home issue' : 'Unspecified')}" />
      <label class="field-label" for="evidence-kind">RECORD TYPE</label><select id="evidence-kind"><option value="observation">Direct observation</option><option value="hypothesis">Hypothesis · unverified</option><option value="action">Action taken</option></select>
      <label class="field-label" for="evidence-note">NOTE</label><textarea id="evidence-note" rows="3" maxlength="600" placeholder="Describe only what you saw, heard or did. Avoid guessing at the cause."></textarea>
      <div class="evidence-form-footer"><span class="microcopy">${state.imageDataUrl ? 'Current frame available in this tab; it will not be stored.' : 'No image attached to this record.'}</span><button class="button button-dark" type="submit">Add record</button></div>
    </form>
    <div class="evidence-toolbar"><b>${state.evidence.length} saved record${state.evidence.length === 1 ? '' : 's'}</b><div><button class="text-button" data-action="export-evidence" ${state.evidence.length ? '' : 'disabled'}>Export JSON</button><button class="text-button" data-action="clear-evidence" ${state.evidence.length ? '' : 'disabled'}>Clear</button></div></div>
    <div class="evidence-list">${rows || '<p class="empty-history">No records yet. Add a direct observation before forming a hypothesis.</p>'}</div>
  </section>`;
}

function saveEvidenceFromForm() {
  const note = app.querySelector('#evidence-note')?.value || '';
  const objectLabel = app.querySelector('#evidence-object')?.value || 'Unspecified';
  const kind = app.querySelector('#evidence-kind')?.value || 'observation';
  const result = addEvidence({ kind, objectLabel, note, sourceFrameAvailable: Boolean(state.imageDataUrl) });
  if (!result) return showToast('Add a short note before saving.');
  state.evidence = listEvidence();
  showToast('Evidence note saved on this device.');
}

function downloadEvidence() {
  if (!state.evidence.length) return showToast('There are no evidence records to export.');
  const blob = new Blob([exportEvidence()], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `specs-evidence-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  showToast('Evidence export prepared.');
}

function renderCameraPanel() {
  let stage = '';
  if (state.imageDataUrl) {
    stage = `<img class="captured-image" src="${state.imageDataUrl}" alt="Locally captured reference frame" />
      <div class="frame-label"><span class="status-dot"></span>${escapeHtml(state.imageLabel || 'Frame captured locally')}</div>`;
  } else if (state.cameraStream) {
    stage = `<video id="camera-preview" autoplay muted playsinline aria-label="Live camera preview"></video>
      <div class="camera-live-label"><span class="live-pulse"></span>LIVE PREVIEW · NOT ANALYZED</div>`;
  } else {
    stage = `<div class="camera-empty">
      <div class="camera-orbit"><span></span><span></span><span></span><div>${icon('camera')}</div></div>
      <b>Bring the real world into view</b>
      <p>Start your camera or add a photo. Frames stay in this tab until you explicitly send a request to a configured model.</p>
      <span class="camera-empty-tag">NO BACKGROUND CAPTURE</span>
    </div>`;
  }
  return `<section class="panel camera-panel">
    <div class="panel-heading"><div><span class="section-kicker">01 / OBSERVE</span><h2>What are we looking at?</h2></div><span class="privacy-tag">${icon('shield')} LOCAL FIRST</span></div>
    <div class="camera-stage ${state.imageDataUrl ? 'has-image' : ''}">${stage}</div>
    <div class="camera-actions">
      ${state.cameraStream ? `<button class="button button-secondary" data-action="stop-camera">Stop camera</button><button class="button button-primary" data-action="capture-frame">Capture frame</button>` : `<button class="button button-primary" data-action="start-camera">${icon('camera')} Start camera</button>`}
      <label class="button button-secondary upload-button">${icon('upload')} Add photo<input id="photo-upload" type="file" accept="image/jpeg,image/png,image/webp" hidden /></label>
      ${state.imageDataUrl ? `<button class="text-button" data-action="clear-frame">Clear frame</button>` : ''}
    </div>
    <p class="microcopy">Camera access requires your permission and a secure browser context. No image is saved to session history.</p>
  </section>`;
}

function renderQuickStarts() {
  const starts = getQuickStarts(state.activeModule);
  return `<div class="quick-starts"><div class="quick-start-heading"><span class="section-kicker">TRY A TASK</span><span class="muted">Choose a starting point</span></div>
    <div class="quick-chip-row">${starts.map((item) => `<button class="quick-chip" data-prompt="${escapeHtml(item.prompt)}" ${item.scenario ? `data-scenario="${item.scenario}"` : ''}>${escapeHtml(item.label)} <span>↗</span></button>`).join('')}</div>
  </div>`;
}

function renderAskPanel() {
  return `<section class="panel ask-panel">
    <div class="panel-heading"><div><span class="section-kicker">02 / ASK</span><h2>What do you need help with?</h2></div><span class="step-count">IN YOUR WORDS</span></div>
    <form id="prompt-form" class="prompt-form">
      <textarea id="prompt-input" rows="3" maxlength="2000" placeholder="e.g. Help me change a flat tire safely…" aria-label="Describe what you need help with">${escapeHtml(state.prompt)}</textarea>
      <div class="prompt-footer"><span class="microcopy">Be specific. SPECS will ask when context is missing.</span><div class="prompt-buttons">
        <button type="button" class="icon-button voice-button" data-action="start-prompt-voice" title="Dictate a request" aria-label="Dictate a request">${icon('mic')}</button>
        <button type="submit" class="button button-dark">Ask SPECS ${icon('arrow')}</button>
      </div></div>
    </form>
    ${renderQuickStarts()}
  </section>`;
}

function renderSafetyCard(result) {
  if (!result) return '';
  return `<section class="safety-card ${result.severity === 'urgent' ? 'urgent' : 'caution'}" role="alert">
    <div class="safety-icon">!</div><div><span class="section-kicker">SAFETY CHECK · ${escapeHtml(result.severity.toUpperCase())}</span><h3>${escapeHtml(result.title)}</h3><p>${escapeHtml(result.message)}</p>
      <ul>${result.actions.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul></div>
  </section>`;
}

function renderAssistantResult() {
  if (!state.assistantResult && state.assistantStatus !== 'loading') return '';
  return `<section class="panel assistant-result"><div class="panel-heading"><div><span class="section-kicker">SPECS RESPONSE</span><h2>${state.assistantStatus === 'loading' ? 'Thinking…' : 'A useful next step'}</h2></div><span class="model-pill">${state.assistantStatus === 'loading' ? 'WORKING' : 'MODEL OUTPUT'}</span></div>
    <p class="response-copy">${escapeHtml(state.assistantResult || 'Checking the configured assistant…')}</p>
    <p class="microcopy">Model responses may be wrong. Follow the safety guidance and verify important details with an authoritative source.</p>
  </section>`;
}

function renderTaskPanel() {
  if (!state.scenario) return `<section class="empty-task panel"><div class="empty-task-mark">02</div><div><span class="section-kicker">03 / GUIDE</span><h2>Your next steps will appear here.</h2><p>Choose a quick start or describe your task. SPECS will use a curated playbook when one exists, and will tell you when it does not.</p></div></section>`;
  const scenario = state.scenario;
  const total = scenario.steps.length;
  const done = state.completed.size;
  const current = scenario.steps[state.currentStep];
  const progress = Math.round((done / total) * 100);
  const allDone = done === total;
  return `<section class="panel task-panel">
    <div class="task-topline"><div><span class="section-kicker">03 / GUIDED SESSION</span><h2>${escapeHtml(scenario.title)}</h2><p>${escapeHtml(scenario.subtitle)}</p></div><span class="task-duration">${escapeHtml(scenario.duration)}</span></div>
    ${scenario.notice ? `<div class="task-notice">${icon('shield')}<span>${escapeHtml(scenario.notice)}</span></div>` : ''}
    <div class="progress-wrap"><div class="progress-label"><span>${done} of ${total} steps complete</span><b>${progress}%</b></div><div class="progress-track"><span style="width:${progress}%"></span></div></div>
    <div class="task-body">
      <div class="step-list" aria-label="Task steps">${scenario.steps.map((step, index) => `<button class="step-list-item ${index === state.currentStep ? 'current' : ''} ${state.completed.has(index) ? 'done' : ''}" data-step="${index}" aria-current="${index === state.currentStep ? 'step' : 'false'}">
        <span class="step-number">${state.completed.has(index) ? '✓' : String(index + 1).padStart(2, '0')}</span><span class="step-list-copy"><b>${escapeHtml(step.title)}</b><small>${state.completed.has(index) ? 'Completed' : index === state.currentStep ? 'Current step' : 'Up next'}</small></span>
      </button>`).join('')}</div>
      <div class="current-step-card">
        ${allDone ? `<div class="complete-mark">✓</div><span class="section-kicker">SESSION COMPLETE</span><h3>Nice work. Review before you wrap up.</h3><p>You've confirmed every step in this guided session. If the real-world result differs from the expected outcome, stop and seek qualified help.</p>` : `<span class="section-kicker">STEP ${String(state.currentStep + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}</span><h3>${escapeHtml(current.title)}</h3><p>${escapeHtml(current.detail)}</p><div class="check-prompt"><span class="check-prompt-icon">✓</span><span>${escapeHtml(current.check)}</span></div>`}
        <div class="step-actions">
          ${allDone ? `<button class="button button-primary" data-action="reset-task">Start again</button>` : `<button class="button button-primary" data-action="complete-step">${icon('check')} Mark step done</button><button class="button button-secondary" data-action="speak-step">${icon('volume')} Read aloud</button>`}
          <button class="text-button" data-action="save-session">Save session</button>
        </div>
      </div>
    </div>
    <div class="task-footnote"><span>Human confirmation required</span><span>AI cannot complete steps for you</span></div>
  </section>`;
}

function isTireGuide() {
  return state.scenario?.id === 'tire-change';
}

function renderTireGuide() {
  const { scenario, completed, currentStep, tireParkingConfirmed, safetyResult } = state;
  const hasStopped = safetyResult?.id === 'roadside-danger';
  const total = scenario.steps.length;
  const done = completed.size;
  const step = scenario.steps[currentStep];
  const allDone = done === total;

  let content;
  if (hasStopped) {
    content = `<section class="tire-surface tire-stop" aria-labelledby="tire-phase">
      <div class="tire-stop-header">${icon('shield')}<h2 id="tire-phase" tabindex="-1">Stop here and get roadside help</h2></div>
      <p>${escapeHtml(safetyResult.message)}</p>
      <ul>${safetyResult.actions.map(action => `<li>${escapeHtml(action)}</li>`).join('')}</ul>
      <div class="tire-actions"><button class="button tire-quiet" data-action="tire-recheck">Recheck parking location</button></div>
    </section>`;
  } else if (!tireParkingConfirmed) {
    content = `<section class="tire-surface" aria-labelledby="tire-phase">
      <h2 id="tire-phase" tabindex="-1">Where are you parked?</h2>
      <p>Start only when the car is stationary on firm, level ground, away from moving traffic.</p>
      <div class="tire-actions">
        <button class="button button-primary" data-action="tire-parked">Parked safely away from traffic ${icon('arrow')}</button>
        <button class="button tire-quiet" data-action="tire-stop">Near traffic or unsure</button>
      </div>
    </section>`;
  } else {
    content = `<div class="tire-workspace">
      <section class="tire-surface" aria-labelledby="tire-phase">
        <div class="tire-progress">
          <label for="tire-progress">${done} of ${total} checks confirmed</label>
          <progress id="tire-progress" value="${done}" max="${total}"></progress>
        </div>
        ${allDone ? `<h2 id="tire-phase" tabindex="-1">Checklist complete</h2>
          <p>You confirmed all seven checks. Follow the spare tire limits in your vehicle manual and arrange repair or replacement of the flat tire.</p>
          <div class="tire-actions">
            <button class="button button-primary" data-action="save-session">${icon('check')} Save session</button>
            <button class="button tire-quiet" data-action="reset-task">Start a new check</button>
          </div>` : `<h2 id="tire-phase" tabindex="-1">${escapeHtml(step.title)}</h2>
          <p>${escapeHtml(step.detail)}</p>
          <div class="tire-confirmation">
            ${icon('check')}<div><strong>Confirm before continuing</strong><p>${escapeHtml(step.check)}</p></div>
          </div>
          <div class="tire-actions">
            <button class="button button-primary" data-action="complete-step">${icon('check')} Confirm and continue</button>
            <button class="button tire-quiet" data-action="speak-step">${icon('volume')} Read aloud</button>
          </div>`}
      </section>
      <details class="tire-overview">
        <summary>Checklist overview</summary>
        <ol>${scenario.steps.map((item, index) => {
          const checked = completed.has(index);
          const current = !allDone && index === currentStep;
          return `<li ${current ? 'aria-current="step"' : ''}>
            <span class="tire-step-mark" aria-hidden="true">${checked ? icon('check') : index + 1}</span>
            <span>${escapeHtml(item.title)}<small>${checked ? 'Confirmed' : current ? 'Current check' : 'Upcoming'}</small></span>
          </li>`;
        }).join('')}</ol>
      </details>
    </div>`;
  }

  return `<main class="tire-guide">
    <nav class="tire-nav" aria-label="Repair guide">
      <button class="button tire-quiet" data-action="tire-exit">${icon('arrow')} Back to Repair</button>
      ${tireParkingConfirmed ? '<button class="button tire-quiet" data-action="tire-reset-location">Parking location changed</button>' : ''}
    </nav>
    <header class="tire-heading">
      <h1>Change a flat tire</h1>
      <p>Follow your vehicle manual and confirm each check as you go.</p>
    </header>
    ${content}
  </main>${renderToast()}`;
}

function renderTireState() {
  render();
  app.querySelector('#tire-phase')?.focus();
}

function updateTireParking(action) {
  stopSpeaking();
  state.activeModule = 'repair';
  stopCamera(state.cameraStream);
  state.cameraStream = null;
  state.tireParkingConfirmed = action === 'tire-parked';
  state.safetyResult = action === 'tire-stop'
    ? evaluateSafety('Flat tire on the highway', 'repair')
    : null;
  state.currentStep = 0;
  state.completed = new Set();
  renderTireState();
}

function renderSessions() {
  if (!state.showHistory) return '';
  const sessions = state.sessions;
  return `<section class="panel history-panel"><div class="panel-heading"><div><span class="section-kicker">LOCAL MEMORY</span><h2>My sessions</h2></div><button class="text-button" data-action="clear-sessions">Clear history</button></div>
    ${sessions.length ? `<div class="session-list">${sessions.map((item) => `<div class="session-row"><div><b>${escapeHtml(item.title)}</b><small>${escapeHtml(new Date(item.savedAt).toLocaleString())}</small></div><span>${item.completedSteps}/${item.totalSteps} steps</span></div>`).join('')}</div>` : `<p class="empty-history">No saved sessions yet. Saved sessions contain task metadata only—not images or transcripts.</p>`}
  </section>`;
}

function renderTaskWorkspace() {
  return `<div class="content-grid"><div class="content-main">${renderObjectFirstPanel()}${renderCameraPanel()}${renderAskPanel()}${renderSafetyCard(state.safetyResult)}${renderAssistantResult()}${state.activeModule === 'inspect' ? renderEvidencePanel() : ''}${renderTaskPanel()}</div>
    <aside class="content-rail"><section class="rail-card"><span class="section-kicker">HOW SPECS WORKS</span><div class="rail-flow"><div><span>01</span><b>Observe</b><small>Camera, photo or words</small></div><i>↓</i><div><span>02</span><b>Understand</b><small>Evidence, context and safety</small></div><i>↓</i><div><span>03</span><b>Guide</b><small>Small, ordered steps</small></div><i>↓</i><div><span>04</span><b>Verify</b><small>You confirm the result</small></div></div></section>
      <section class="rail-card"><span class="section-kicker">CAPABILITY STATUS</span><div class="status-row"><span>Camera capture</span><b class="status-ready">Ready on permission</b></div><div class="status-row"><span>Curated playbooks</span><b class="status-ready">Available</b></div><div class="status-row"><span>Visual AI</span><b class="status-off">Not configured</b></div><div class="status-row"><span>AR tracking</span><b class="status-off">Lens build pending</b></div></section>
      <section class="rail-card privacy-rail">${icon('shield')}<div><b>Your frame stays local</b><p>Nothing is uploaded unless you choose to ask a configured model. The current build does not save images.</p></div></section>
    </aside></div>`;
}

function renderCommunicate() {
  const phrases = ['I need help.', 'Please speak slowly.', 'Please write that down.', 'I use ASL. Please arrange a qualified ASL interpreter.', 'I prefer written communication.', 'Thank you.'];
  return `<div class="content-grid"><div class="content-main">
    <section class="panel communication-panel"><div class="panel-heading"><div><span class="section-kicker">01 / COMMUNICATE</span><h2>Make the message easier to share.</h2></div><span class="privacy-tag">NO RECORDING BY DEFAULT</span></div>
      <div class="caption-stage"><div class="caption-live"><span class="live-pulse ${state.isListening ? '' : 'paused'}"></span>${state.isListening ? 'LISTENING FOR SPEECH' : 'CAPTIONS PAUSED'}</div><p id="caption-output">${escapeHtml(state.captionText || 'Spoken words will appear here when you start captions.')}</p><small>Browser speech recognition availability and accuracy vary by device, language and browser.</small></div>
      <div class="camera-actions"><button class="button button-primary" data-action="start-captions" ${state.isListening ? 'disabled' : ''}>${icon('mic')} Start captions</button><button class="button button-secondary" data-action="stop-captions" ${!state.isListening ? 'disabled' : ''}>Stop captions</button><button class="button button-secondary" data-action="clear-captions">Clear text</button></div>
      ${state.speechNotice ? `<p class="inline-notice">${escapeHtml(state.speechNotice)}</p>` : ''}
    </section>
    <section class="panel phrase-panel"><div class="panel-heading"><div><span class="section-kicker">02 / PHRASE BOARD</span><h2>Say it clearly, your way.</h2></div><span class="step-count">TEXT → SPEECH</span></div>
      <div class="phrase-grid">${phrases.map((phrase) => `<button class="phrase-card" data-phrase="${escapeHtml(phrase)}"><span>↗</span><b>${escapeHtml(phrase)}</b><small>Tap to speak</small></button>`).join('')}</div>
      <label class="field-label" for="phrase-input">Write a custom phrase</label><div class="phrase-input-row"><input id="phrase-input" value="${escapeHtml(state.phraseText)}" maxlength="500" /><button class="button button-dark" data-action="speak-custom">${icon('volume')} Speak</button></div>
    </section>
    <section class="safety-card caution"><div class="safety-icon">i</div><div><span class="section-kicker">IMPORTANT DISTINCTION</span><h3>Sign-language recognition is not connected yet.</h3><p>This build provides speech captions, text-to-speech and a phrase board. It does not recognize or translate signed languages. Any future interpreter must name its supported sign language and be validated with Deaf signers.</p></div></section>
  </div><aside class="content-rail"><section class="rail-card"><span class="section-kicker">COMMUNICATION TOOLS</span><div class="status-row"><span>Speech captions</span><b class="${speechRecognitionAvailable() ? 'status-ready' : 'status-off'}">${speechRecognitionAvailable() ? 'Browser supported' : 'Unavailable here'}</b></div><div class="status-row"><span>Text-to-speech</span><b class="status-ready">${'speechSynthesis' in window ? 'Available' : 'Unavailable'}</b></div><div class="status-row"><span>Sign recognition</span><b class="status-off">Not connected</b></div></section><section class="rail-card"><span class="section-kicker">GOOD PRACTICE</span><p class="rail-copy">Ask the person which communication method they prefer. Captions, writing, gestures and a qualified interpreter are not interchangeable.</p></section></aside></div>`;
}

function renderRipple() {
  const data = state.ripple;
  const waterY = 244 - Math.round(data.waterLevel * 1.42);
  const waterHeight = 244 - waterY;
  return `<div class="lab-intro"><span class="section-kicker">RIPPLE / CHANGE THE FUTURE</span><h2>What changes the outcome?</h2><p>Adjust the town’s conditions and see how the simplified model responds.</p></div>
    <section class="panel ripple-panel"><div class="ripple-scene-wrap"><div class="ripple-scene-label"><span>MODEL VIEW</span><span>ILLUSTRATIVE · NOT A FORECAST</span></div>
      <svg class="ripple-scene" viewBox="0 0 720 290" role="img" aria-label="Illustrative miniature town showing water level">
        <defs><linearGradient id="waterFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#77d8d0" stop-opacity=".86"/><stop offset="1" stop-color="#287c91" stop-opacity=".96"/></linearGradient></defs>
        <rect x="0" y="0" width="720" height="290" rx="16" fill="#17282d"/>
        <path d="M0 224 Q130 205 240 220 T480 218 T720 215 V290 H0Z" fill="#465d52"/>
        <path d="M0 250 Q110 237 210 248 T420 247 T720 244" fill="none" stroke="#829b78" stroke-width="2" opacity=".5"/>
        <g stroke="#d8dfca" stroke-width="2" stroke-linejoin="round">
          <g transform="translate(80 110)"><path d="M0 48 52 8 104 48V112H0Z" fill="#e4c59c"/><path d="M-8 49 52 0 112 49" fill="none" stroke="#b87957" stroke-width="8"/><rect x="42" y="72" width="23" height="40" fill="#6b5549"/><rect x="12" y="60" width="20" height="19" fill="#93c4bd"/><rect x="72" y="60" width="20" height="19" fill="#93c4bd"/></g>
          <g transform="translate(265 135) scale(.82)"><path d="M0 48 52 8 104 48V112H0Z" fill="#c5d4c3"/><path d="M-8 49 52 0 112 49" fill="none" stroke="#879b8e" stroke-width="8"/><rect x="42" y="72" width="23" height="40" fill="#5e675e"/><rect x="12" y="60" width="20" height="19" fill="#93c4bd"/><rect x="72" y="60" width="20" height="19" fill="#93c4bd"/></g>
          <g transform="translate(500 95) scale(1.05)"><path d="M0 48 52 8 104 48V112H0Z" fill="#e5d6b2"/><path d="M-8 49 52 0 112 49" fill="none" stroke="#c17d57" stroke-width="8"/><rect x="42" y="72" width="23" height="40" fill="#68584b"/><rect x="12" y="60" width="20" height="19" fill="#93c4bd"/><rect x="72" y="60" width="20" height="19" fill="#93c4bd"/></g>
        </g>
        <path d="M0 ${waterY} Q110 ${waterY - 9} 220 ${waterY} T440 ${waterY} T720 ${waterY} V290 H0Z" fill="url(#waterFill)" opacity=".9"/>
        <path d="M0 ${waterY} Q110 ${waterY - 9} 220 ${waterY} T440 ${waterY} T720 ${waterY}" fill="none" stroke="#b6fff0" stroke-width="3"/>
        <rect data-barrier="true" x="420" y="${Math.max(150, 240 - data.barrier * .55)}" width="24" height="70" rx="4" fill="#b7f36b" stroke="#e7ffba" stroke-width="2"/>
        <text data-barrier-label="true" x="432" y="${Math.max(140, 230 - data.barrier * .55)}" text-anchor="middle" fill="#e8f5dc" font-size="11">BARRIER</text>
        <text x="24" y="30" fill="#a9c0b6" font-size="11" letter-spacing="2">MINIATURE TOWN / SCENARIO 01</text>
        <text x="690" y="30" text-anchor="end" fill="#a9c0b6" font-size="11">WATER ${data.waterLevel}%</text>
      </svg>
      <div class="ripple-scene-footer"><span><i class="legend-dot water"></i> Simulated water</span><span><i class="legend-dot land"></i> Town surface</span><span><i class="legend-dot barrier"></i> Intervention</span></div>
    </div>
    <div class="ripple-controls"><div class="control-row"><label for="rainfall-range"><span>Rainfall intensity</span><b id="rainfall-value">${data.rainfall}%</b></label><input id="rainfall-range" type="range" min="0" max="100" value="${data.rainfall}" /></div>
      <div class="control-row"><label for="drainage-range"><span>Drainage capacity</span><b id="drainage-value">${data.drainage}%</b></label><input id="drainage-range" type="range" min="0" max="100" value="${data.drainage}" /></div>
      <div class="control-row"><label for="barrier-range"><span>Barrier height</span><b id="barrier-value">${data.barrier}%</b></label><input id="barrier-range" type="range" min="0" max="100" value="${data.barrier}" /></div>
      <button class="text-button" data-action="reset-ripple">Reset scenario ↺</button>
    </div>
    <div class="ripple-results"><div class="ripple-stat"><small>WATER LEVEL</small><b id="water-level">${data.waterLevel}%</b></div><div class="ripple-stat"><small>HOMES AFFECTED*</small><b id="homes-affected">${data.affectedHomes}</b></div><div class="ripple-stat"><small>SCENARIO RISK</small><b id="risk-level" class="risk-${data.risk.toLowerCase()}">${data.risk}</b></div><p id="ripple-explanation">${escapeHtml(data.explanation)}</p></div>
    <p class="microcopy">*The homes count is a visual teaching indicator, not a prediction. This simplified model is not calibrated against a real town, weather feed, terrain map or hydrological data.</p></section>`;
}

const eventData = [
  { time: '06:10', title: 'Heavy rain begins', detail: 'Rainfall rises quickly over the town. The ground is already wet from earlier showers.', clue: 'Weather log · rainfall increasing' },
  { time: '06:28', title: 'Drainage slows', detail: 'Leaves and debris partially block the channel. Less water can leave the street.', clue: 'Maintenance note · drain obstruction' },
  { time: '06:41', title: 'Barrier is left low', detail: 'A temporary barrier is not raised before the next wave of runoff arrives.', clue: 'Site photo · barrier position' },
  { time: '07:05', title: 'Water reaches the first homes', detail: 'Runoff collects along the lower street. The sequence suggests several contributing factors rather than one isolated cause.', clue: 'Resident report · water at doorstep' }
];

function renderEchoCase() {
  const selected = eventData[state.selectedEvent];
  return `<div class="lab-intro"><span class="section-kicker">ECHOCASE / INVESTIGATE THE PAST</span><h2>Reconstruct what happened.</h2><p>Follow the evidence in time order. The scenario is fictional and designed to teach causal reasoning.</p></div>
    <section class="panel echo-panel"><div class="timeline-list">${eventData.map((item, index) => `<button class="timeline-item ${index === state.selectedEvent ? 'selected' : ''}" data-event="${index}"><span class="timeline-time">${item.time}</span><span class="timeline-marker"></span><span class="timeline-copy"><b>${item.title}</b><small>${item.clue}</small></span></button>`).join('')}</div>
      <div class="event-detail"><span class="section-kicker">EVIDENCE ${String(state.selectedEvent + 1).padStart(2, '0')} / 04</span><h3>${selected.title}</h3><p>${selected.detail}</p><div class="evidence-label">SOURCE TYPE <b>${selected.clue}</b></div><div class="event-nav"><button class="button button-secondary" data-action="event-prev" ${state.selectedEvent === 0 ? 'disabled' : ''}>Previous</button><button class="button button-primary" data-action="event-next" ${state.selectedEvent === eventData.length - 1 ? 'disabled' : ''}>Next event ${icon('arrow')}</button></div></div>
    </section><p class="microcopy">ECHOCASE teaches evidence ordering and causal hypotheses. It does not claim to reconstruct real events from sensor data.</p>`;
}

function renderSpectra() {
  const net = Math.max(0, state.force - state.friction);
  const arrowWidth = Math.max(16, Math.round(net * 2.6));
  return `<div class="lab-intro"><span class="section-kicker">SPECTRA / SEE THE INVISIBLE</span><h2>Make forces visible.</h2><p>Explore how a push and friction change the motion of a simplified object.</p></div>
    <section class="panel spectra-panel"><div class="force-stage"><div class="force-object" style="transform:translateX(${Math.min(150, net * 1.35)}px)"><span>OBJECT</span></div><div class="force-arrow" style="width:${arrowWidth}px"><span>NET FORCE →</span></div><div class="force-baseline"></div></div>
      <div class="ripple-controls"><div class="control-row"><label for="force-range"><span>Applied push</span><b id="force-value">${state.force}%</b></label><input id="force-range" type="range" min="0" max="100" value="${state.force}" /></div><div class="control-row"><label for="friction-range"><span>Friction</span><b id="friction-value">${state.friction}%</b></label><input id="friction-range" type="range" min="0" max="100" value="${state.friction}" /></div></div>
      <div class="ripple-results"><div class="ripple-stat"><small>NET FORCE (ILLUSTRATIVE)</small><b id="net-force">${net}</b></div><div class="ripple-stat"><small>EXPECTED MOTION</small><b id="motion-state">${net > 10 ? 'Moves' : 'Little movement'}</b></div><p id="force-explanation">${net > 10 ? 'The applied push is greater than the opposing friction in this simplified example.' : 'Friction nearly balances the push. Increase the push or reduce friction to change the outcome.'}</p></div>
      <p class="microcopy">This is a conceptual teaching diagram, not a calibrated mechanics simulator.</p></section>`;
}

function renderLearn() {
  const tabs = [
    { id: 'ripple', label: 'RIPPLE', desc: 'Change the future' },
    { id: 'echocase', label: 'ECHOCASE', desc: 'Investigate the past' },
    { id: 'spectra', label: 'SPECTRA', desc: 'See the invisible' }
  ];
  const content = state.learnTab === 'echocase' ? renderEchoCase() : state.learnTab === 'spectra' ? renderSpectra() : renderRipple();
  return `<div class="learn-shell"><div class="learn-tabs">${tabs.map((tab) => `<button class="learn-tab ${state.learnTab === tab.id ? 'active' : ''}" data-learn-tab="${tab.id}"><b>${tab.label}</b><small>${tab.desc}</small></button>`).join('')}</div>${content}</div>`;
}

function renderLearnWorkspace() {
  return `<div class="content-grid"><div class="content-main">${renderLearn()}</div><aside class="content-rail"><section class="rail-card"><span class="section-kicker">ONE SHARED WORLD</span><div class="rail-flow"><div><span>RIPPLE</span><b>Change the future</b><small>Intervene and compare</small></div><i>↓</i><div><span>ECHOCASE</span><b>Investigate the past</b><small>Order evidence and causes</small></div><i>↓</i><div><span>SPECTRA</span><b>See the invisible</b><small>Visualize forces and systems</small></div></div></section><section class="rail-card"><span class="section-kicker">MODEL BOUNDARY</span><p class="rail-copy">These labs are deterministic learning experiences. They are not live sensor analytics, weather forecasts or engineering assessments.</p></section></aside></div>`;
}

function renderWorkspace() {
  if (state.activeModule === 'communicate') return renderCommunicate();
  if (state.activeModule === 'learn') return renderLearnWorkspace();
  return renderTaskWorkspace();
}

function renderToast() {
  return state.toast ? `<div class="toast" role="status">${escapeHtml(state.toast)}</div>` : '';
}

function render() {
  if (isTireGuide()) {
    app.innerHTML = renderTireGuide();
    return;
  }
  app.innerHTML = `<div class="app-shell ${state.largeText ? 'large-text' : ''}">${renderSidebar()}<main class="main-area">${renderTopbar()}<div class="page-content">${renderHero()}${renderWorkspace()}${renderSessions()}</div><footer class="app-footer"><span>© 2026 SPECS · Built to help people do more themselves.</span><span>Prototype only · verify important instructions</span></footer></main>${renderToast()}</div>`;
  const video = app.querySelector('#camera-preview');
  if (video && state.cameraStream) {
    video.srcObject = state.cameraStream;
    video.play().catch(() => {});
  }
}

function showToast(message) {
  state.toast = message;
  render();
  window.setTimeout(() => { state.toast = ''; render(); }, 2600);
}

function beginScenario(id) {
  const scenario = getScenario(id);
  if (!scenario) return;
  state.scenario = scenario;
  state.currentStep = 0;
  state.completed = new Set();
  state.safetyResult = null;
  state.assistantResult = '';
  state.assistantStatus = 'idle';
  state.prompt = '';
  if (isTireGuide()) {
    updateTireParking('tire-recheck');
    return;
  }
  render();
}

async function askAssistant() {
  const prompt = state.prompt.trim();
  const objectLabels = { vehicle: 'vehicle or tire', appliance: 'household appliance', pet: 'pet', home: 'home maintenance issue', other: 'user-selected object' };
  const intentLabels = { understand: 'understand', repair: 'repair', document: 'document', care: 'care for' };
  const context = `User-selected object: ${objectLabels[state.selectedObject] || 'unspecified'}. Requested outcome: ${intentLabels[state.selectedIntent] || 'understand'}. This context was selected by the user and is not a visual recognition result.`;
  const effectivePrompt = `${prompt}${prompt ? '\n\n' : ''}${context}`;
  if (!prompt && !state.imageDataUrl) {
    state.assistantResult = 'Describe what you need help with, or add a photo first.';
    state.assistantStatus = 'error';
    render();
    return;
  }
  const safety = evaluateSafety(effectivePrompt, state.activeModule);
  const scenario = inferScenario(prompt, state.activeModule);
  if (safety.id === 'roadside-danger' && scenario?.id === 'tire-change') {
    state.scenario = scenario;
    state.assistantResult = '';
    state.assistantStatus = 'idle';
    updateTireParking('tire-stop');
    return;
  }
  if (safety.action !== 'allow') {
    state.safetyResult = safety;
    state.scenario = null;
    state.assistantResult = '';
    state.assistantStatus = 'idle';
    render();
    return;
  }
  state.safetyResult = null;
  if (scenario?.id === 'tire-change') {
    beginScenario(scenario.id);
    return;
  }
  if (scenario) {
    state.scenario = scenario;
    state.currentStep = 0;
    state.completed = new Set();
    state.assistantResult = '';
    state.assistantStatus = 'idle';
    render();
    return;
  }
  state.assistantStatus = 'loading';
  state.assistantResult = '';
  render();
  try {
    const response = await fetch('/api/assistant', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ moduleId: state.activeModule, prompt: effectivePrompt, imageDataUrl: state.imageDataUrl || undefined })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      if (response.status === 503 || data.code === 'provider_not_configured') {
        state.assistantResult = state.imageDataUrl
          ? 'Your image is captured locally, but visual understanding is not connected. No AI image analysis was performed. Configure the server-side model adapter to enable it. You can still use the curated playbooks.'
          : 'The AI model is not connected yet. No AI response was generated. You can still use the curated playbooks and supported workflows.';
      } else {
        state.assistantResult = data.error || 'The assistant could not complete this request. Please try again.';
      }
      state.assistantStatus = 'error';
    } else {
      state.assistantResult = String(data.answer || 'The model returned an empty response.').slice(0, 8000);
      state.assistantStatus = 'done';
    }
  } catch {
    state.assistantResult = 'The local assistant endpoint is unavailable. Run the SPECS server and try again. No image was sent.';
    state.assistantStatus = 'error';
  }
  render();
}

async function handleCameraStart() {
  try {
    state.cameraStream = await startCamera();
    state.imageDataUrl = '';
    state.imageLabel = '';
    render();
  } catch (error) {
    showToast(error.message || 'Could not start the camera.');
  }
}

function handleCameraStop() {
  stopCamera(state.cameraStream);
  state.cameraStream = null;
  render();
}

function handleCapture() {
  try {
    const video = app.querySelector('#camera-preview');
    state.imageDataUrl = captureFrame(video);
    state.imageLabel = 'Captured frame · stored in this tab';
    stopCamera(state.cameraStream);
    state.cameraStream = null;
    render();
  } catch (error) { showToast(error.message); }
}

async function handleUpload(file) {
  try {
    state.imageDataUrl = await readImageFile(file);
    state.imageLabel = `${file.name} · resized in browser`;
    stopCamera(state.cameraStream);
    state.cameraStream = null;
    render();
  } catch (error) { showToast(error.message); }
}

function updateStepDone() {
  if (!state.scenario || (isTireGuide() && !state.tireParkingConfirmed)) return;
  state.completed.add(state.currentStep);
  const next = state.scenario.steps.findIndex((_, index) => !state.completed.has(index));
  state.currentStep = next === -1 ? state.scenario.steps.length - 1 : next;
  if (isTireGuide()) {
    stopSpeaking();
    renderTireState();
  } else render();
}

function saveCurrentSession() {
  if (!state.scenario) return showToast('Start a guided session before saving.');
  const ok = saveSession({
    id: `${state.scenario.id}-${Date.now()}`,
    scenarioId: state.scenario.id,
    title: state.scenario.title,
    completedSteps: state.completed.size,
    totalSteps: state.scenario.steps.length,
    savedAt: new Date().toISOString()
  });
  state.sessions = listSessions();
  showToast(ok ? 'Session saved on this device.' : 'Could not save session on this device.');
}

function updateRipple() {
  const rainfall = Number(app.querySelector('#rainfall-range')?.value ?? state.ripple.rainfall);
  const drainage = Number(app.querySelector('#drainage-range')?.value ?? state.ripple.drainage);
  const barrier = Number(app.querySelector('#barrier-range')?.value ?? state.ripple.barrier);
  state.ripple = simulateFlood({ rainfall, drainage, barrier });
  const data = state.ripple;
  const values = {
    '#rainfall-value': `${data.rainfall}%`, '#drainage-value': `${data.drainage}%`, '#barrier-value': `${data.barrier}%`,
    '#water-level': `${data.waterLevel}%`, '#homes-affected': String(data.affectedHomes), '#risk-level': data.risk,
    '#ripple-explanation': data.explanation
  };
  for (const [selector, value] of Object.entries(values)) {
    const node = app.querySelector(selector);
    if (node) node.textContent = value;
  }
  const risk = app.querySelector('#risk-level');
  if (risk) risk.className = `risk-${data.risk.toLowerCase()}`;
  const svg = app.querySelector('.ripple-scene');
  if (svg) {
    const waterY = 244 - Math.round(data.waterLevel * 1.42);
    const waterPath = svg.querySelector('path[fill="url(#waterFill)"]');
    const wavePath = svg.querySelector('path[stroke="#b6fff0"]');
    const label = svg.querySelector('text[text-anchor="end"]');
    const barrier = svg.querySelector('[data-barrier]');
    const barrierLabel = svg.querySelector('[data-barrier-label]');
    if (waterPath) waterPath.setAttribute('d', `M0 ${waterY} Q110 ${waterY - 9} 220 ${waterY} T440 ${waterY} T720 ${waterY} V290 H0Z`);
    if (wavePath) wavePath.setAttribute('d', `M0 ${waterY} Q110 ${waterY - 9} 220 ${waterY} T440 ${waterY} T720 ${waterY}`);
    if (label) label.textContent = `WATER ${data.waterLevel}%`;
    if (barrier) barrier.setAttribute('y', String(Math.max(150, 240 - data.barrier * .55)));
    if (barrierLabel) barrierLabel.setAttribute('y', String(Math.max(140, 230 - data.barrier * .55)));
  }
}

function updateForce() {
  const force = Number(app.querySelector('#force-range')?.value ?? state.force);
  const friction = Number(app.querySelector('#friction-range')?.value ?? state.friction);
  state.force = force; state.friction = friction;
  const net = Math.max(0, force - friction);
  const object = app.querySelector('.force-object');
  const arrow = app.querySelector('.force-arrow');
  if (object) object.style.transform = `translateX(${Math.min(150, net * 1.35)}px)`;
  if (arrow) arrow.style.width = `${Math.max(16, Math.round(net * 2.6))}px`;
  const setText = (selector, value) => { const node = app.querySelector(selector); if (node) node.textContent = value; };
  setText('#force-value', `${force}%`); setText('#friction-value', `${friction}%`); setText('#net-force', String(net));
  setText('#motion-state', net > 10 ? 'Moves' : 'Little movement');
  setText('#force-explanation', net > 10 ? 'The applied push is greater than the opposing friction in this simplified example.' : 'Friction nearly balances the push. Increase the push or reduce friction to change the outcome.');
}

app.addEventListener('input', (event) => {
  if (event.target.id === 'prompt-input') state.prompt = event.target.value;
  if (event.target.id === 'phrase-input') state.phraseText = event.target.value;
  if (['rainfall-range', 'drainage-range', 'barrier-range'].includes(event.target.id)) updateRipple();
  if (['force-range', 'friction-range'].includes(event.target.id)) updateForce();
});

app.addEventListener('change', (event) => {
  if (event.target.id === 'photo-upload' && event.target.files?.[0]) handleUpload(event.target.files[0]);
});

app.addEventListener('submit', (event) => {
  if (event.target.id === 'prompt-form') {
    event.preventDefault();
    state.prompt = app.querySelector('#prompt-input')?.value ?? state.prompt;
    askAssistant();
  }
  if (event.target.id === 'evidence-form') {
    event.preventDefault();
    saveEvidenceFromForm();
  }
});

app.addEventListener('click', async (event) => {
  const moduleTarget = event.target.closest('[data-module]');
  if (moduleTarget) {
    state.activeModule = moduleTarget.dataset.module;
    state.scenario = null; state.completed = new Set(); state.safetyResult = null;
    state.assistantResult = ''; state.assistantStatus = 'idle'; state.prompt = '';
    render(); return;
  }
  const objectTarget = event.target.closest('[data-object]');
  if (objectTarget) { state.selectedObject = objectTarget.dataset.object; render(); return; }
  const intentTarget = event.target.closest('[data-intent]');
  if (intentTarget) { state.selectedIntent = intentTarget.dataset.intent; render(); return; }
  const evidenceDeleteTarget = event.target.closest('[data-evidence-delete]');
  if (evidenceDeleteTarget) { deleteEvidence(evidenceDeleteTarget.dataset.evidenceDelete); state.evidence = listEvidence(); render(); return; }
  const scenarioTarget = event.target.closest('[data-scenario]');
  if (scenarioTarget) { beginScenario(scenarioTarget.dataset.scenario); return; }
  const promptTarget = event.target.closest('[data-prompt]');
  if (promptTarget) {
    state.prompt = promptTarget.dataset.prompt || '';
    if (promptTarget.dataset.scenario) beginScenario(promptTarget.dataset.scenario);
    else { render(); askAssistant(); }
    return;
  }
  const phraseTarget = event.target.closest('[data-phrase]');
  if (phraseTarget) { state.phraseText = phraseTarget.dataset.phrase; speak(state.phraseText); return; }
  const stepTarget = event.target.closest('[data-step]');
  if (stepTarget && state.scenario) { state.currentStep = Number(stepTarget.dataset.step); render(); return; }
  const eventTarget = event.target.closest('[data-event]');
  if (eventTarget) { state.selectedEvent = Number(eventTarget.dataset.event); render(); return; }
  const tabTarget = event.target.closest('[data-learn-tab]');
  if (tabTarget) { state.learnTab = tabTarget.dataset.learnTab; render(); return; }
  const actionTarget = event.target.closest('[data-action]');
  if (!actionTarget) return;
  const action = actionTarget.dataset.action;
  if (isTireGuide() && action === 'tire-exit') {
    stopSpeaking();
    state.scenario = null;
    state.safetyResult = null;
    state.completed = new Set();
    render();
    const entry = app.querySelector('[data-scenario="tire-change"]');
    entry?.focus();
    return;
  }
  if (isTireGuide() && ['tire-parked', 'tire-stop', 'tire-recheck', 'tire-reset-location'].includes(action)) {
    updateTireParking(action);
    return;
  }
  if (action === 'start-camera') await handleCameraStart();
  else if (action === 'stop-camera') handleCameraStop();
  else if (action === 'capture-frame') handleCapture();
  else if (action === 'clear-frame') { state.imageDataUrl = ''; state.imageLabel = ''; render(); }
  else if (action === 'complete-step') updateStepDone();
  else if (action === 'reset-task') { if (state.scenario) beginScenario(state.scenario.id); }
  else if (action === 'save-session') saveCurrentSession();
  else if (action === 'speak-step' && state.scenario) speak(state.scenario.steps[state.currentStep]?.detail || '');
  else if (action === 'toggle-history') { state.showHistory = !state.showHistory; state.sessions = listSessions(); render(); }
  else if (action === 'clear-sessions') { if (window.confirm('Clear saved SPECS session history on this device?')) { clearSessions(); state.sessions = []; render(); } }
  else if (action === 'toggle-large-text') { state.largeText = !state.largeText; render(); }
  else if (action === 'start-prompt-voice') {
    const recognition = startSpeechRecognition({
      continuous: false, interimResults: false,
      onResult: (transcript) => { state.prompt = transcript; const input = app.querySelector('#prompt-input'); if (input) input.value = transcript; },
      onError: (error) => showToast(`Voice input: ${error}`)
    });
    state.promptRecognition = recognition;
    if (recognition) recognition.onend = () => { state.promptRecognition = null; };
    else showToast('Speech input is not supported in this browser.');
  }
  else if (action === 'start-captions') {
    state.captionText = '';
    state.speechRecognition = startSpeechRecognition({
      onResult: (transcript) => { state.captionText = transcript; const output = app.querySelector('#caption-output'); if (output) output.textContent = transcript; },
      onError: (error) => { state.speechNotice = `Speech recognition reported: ${error}`; state.isListening = false; render(); }
    });
    state.isListening = Boolean(state.speechRecognition);
    if (state.speechRecognition) state.speechRecognition.onend = () => { state.isListening = false; state.speechRecognition = null; if (app.querySelector('#caption-output')) render(); };
    if (!state.speechRecognition) state.speechNotice = 'This browser does not expose speech recognition. You can still use the phrase board and text-to-speech.';
    render();
  }
  else if (action === 'stop-captions') { state.speechRecognition?.stop?.(); state.speechRecognition = null; state.isListening = false; render(); }
  else if (action === 'clear-captions') { state.captionText = ''; render(); }
  else if (action === 'speak-custom') { state.phraseText = app.querySelector('#phrase-input')?.value ?? state.phraseText; if (!speak(state.phraseText)) showToast('Text-to-speech is not supported in this browser.'); }
  else if (action === 'reset-ripple') { state.ripple = simulateFlood({ rainfall: 52, drainage: 48, barrier: 40 }); render(); }
  else if (action === 'export-evidence') downloadEvidence();
  else if (action === 'clear-evidence') { if (window.confirm('Clear all SPECS evidence notes stored on this device?')) { clearEvidence(); state.evidence = []; render(); } }
  else if (action === 'event-prev') { state.selectedEvent = Math.max(0, state.selectedEvent - 1); render(); }
  else if (action === 'event-next') { state.selectedEvent = Math.min(eventData.length - 1, state.selectedEvent + 1); render(); }
});

window.addEventListener('beforeunload', () => {
  stopCamera(state.cameraStream);
  state.speechRecognition?.stop?.();
  state.promptRecognition?.stop?.();
  stopSpeaking();
});

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}

if (new URLSearchParams(location.search).get('guide') === 'flat-tire') beginScenario('tire-change');
else render();
