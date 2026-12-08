import { stations, panels } from './content.js';

const $ = (selector) => document.querySelector(selector);
const canvas = $('#world-canvas');
const panel = $('#detail-panel');
const panelContent = $('#panel-content');
const panelKicker = $('#panel-kicker');
const toast = $('#toast');
const stationLabels = $('#station-labels');
const found = new Set();
let world = null;
let toastTimer = null;
let activeStation = null;
let coreUnlocked = false;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2400);
}

function renderPanel(key) {
  const data = panels[key];
  if (!data) return;
  panelKicker.textContent = data.kicker;
  const items = data.items.map((item, index) => {
    const body = `<span class="item-no">${String(index + 1).padStart(2, '0')}</span><span><strong>${item[0]}</strong><small>${item[1]}</small></span>`;
    if (key === 'index' && stations[index]) {
      return `<li class="index-item"><button type="button" class="panel-item-button" data-open-station="${stations[index].id}">${body}<span class="index-arrow">↗</span></button></li>`;
    }
    return `<li>${body}</li>`;
  }).join('');
  const tags = (data.tags || []).map((tag) => `<span>${tag}</span>`).join('');
  const link = data.link ? `<a class="panel-link" href="${data.link.href}" target="_blank" rel="noopener noreferrer">${data.link.label}<span aria-hidden="true">↗</span></a>` : '';
  panelContent.innerHTML = `
    <p class="panel-overline">${data.overline}</p>
    <h2 id="panel-title">${data.title}</h2>
    <p class="panel-intro">${data.intro}</p>
    <div class="panel-divider"></div>
    <ol class="panel-list">${items}</ol>
    <div class="panel-tags">${tags}</div>
    ${link}
  `;
  panelContent.querySelectorAll('[data-open-station]').forEach((button) => {
    button.addEventListener('click', () => selectStation(button.dataset.openStation));
  });
  panel.hidden = false;
  panel.setAttribute('aria-hidden', 'false');
  panelContent.scrollTop = 0;
}

function openPanel(key) {
  renderPanel(key);
  if (key === 'about' || key === 'contact' || key === 'index') activeStation = null;
  updateStationLabels();
}

function closePanel() {
  panel.hidden = true;
  panel.setAttribute('aria-hidden', 'true');
  activeStation = null;
  updateStationLabels();
}

function updateProgress() {
  const count = found.size;
  $('#found-count').textContent = `${String(count).padStart(2, '0')} / 04`;
  $('#progress-fill').style.width = `${count / stations.length * 100}%`;
  $('#progress-copy').textContent = count === 4 ? '四处信标已记录。隐藏坐标已解锁。' : `已记录 ${count} 处信标，继续寻找剩余坐标。`;
  if (count === 4 && !coreUnlocked) {
    coreUnlocked = true;
    $('#core-button').hidden = false;
    world?.unlockCore();
    showToast('四处信标已记录：隐藏坐标已经出现。');
  }
}

function updateStationLabels() {
  for (const station of stations) {
    const button = stationLabels.querySelector(`[data-station="${station.id}"]`);
    if (!button) continue;
    button.classList.toggle('is-found', found.has(station.id));
    button.classList.toggle('is-active', activeStation === station.id);
  }
}

function createStationLabels() {
  stationLabels.innerHTML = stations.map((station) => `
    <button class="station-label" type="button" data-station="${station.id}" aria-label="探索${station.title}">
      <span class="label-index">${station.index}</span>
      <span class="label-name">${station.title}</span>
      <span class="label-state" aria-hidden="true"></span>
    </button>
  `).join('');
  stationLabels.addEventListener('click', (event) => {
    const button = event.target.closest('[data-station]');
    if (button) selectStation(button.dataset.station);
  });
}

function selectStation(id) {
  if (id === 'locked-core') {
    showToast('先记录地图上的四处信标。');
    return;
  }
  if (id === 'core') {
    if (found.size < 4) {
      showToast('隐藏坐标尚未解锁。');
      return;
    }
    activeStation = null;
    world?.focusOnStation('core');
    openPanel('core');
    return;
  }
  const station = stations.find((item) => item.id === id);
  if (!station) return;
  found.add(id);
  activeStation = id;
  world?.focusOnStation(id);
  world?.pulseStation(id);
  updateProgress();
  updateStationLabels();
  openPanel(id);
}

function updateLabels() {
  if (!world) return;
  const positions = world.getLabelPositions();
  for (const [id, position] of Object.entries(positions)) {
    const button = stationLabels.querySelector(`[data-station="${id}"]`);
    if (!button) continue;
    button.style.left = `${position.x}px`;
    button.style.top = `${position.y}px`;
    button.style.visibility = position.visible ? 'visible' : 'hidden';
  }
  requestAnimationFrame(updateLabels);
}

function setupControls() {
  $('#explore-button').addEventListener('click', () => {
    const first = stations[0];
    selectStation(first.id);
    showToast('点击地图上的其他信标，继续探索。');
  });
  $('#index-button').addEventListener('click', () => openPanel('index'));
  $('#core-button').addEventListener('click', () => selectStation('core'));
  $('#panel-close').addEventListener('click', closePanel);
  $('#quality-button').addEventListener('click', () => {
    if (!world) return;
    const next = world.getQuality() === 'HIGH' ? 'LOW' : 'HIGH';
    world.setQuality(next);
    $('#quality-button span').textContent = next === 'HIGH' ? '高' : '省电';
    $('#render-quality').textContent = `QUALITY · ${next}`;
  });
  document.querySelectorAll('[data-panel]').forEach((button) => {
    button.addEventListener('click', () => openPanel(button.dataset.panel));
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closePanel();
  });
}

createStationLabels();
setupControls();

try {
  const { createWorld } = await import('./world.js');
  world = createWorld({
    canvas,
    stations,
    onSelect: selectStation,
    onHover: (id) => {
      const label = id ? stations.find((station) => station.id === id) : null;
      if (label) canvas.setAttribute('aria-label', `已指向${label.title}，点击探索`);
    },
  });
  document.body.classList.add('webgl-ready');
  if (coreUnlocked) world.unlockCore();
  updateLabels();
} catch (error) {
  console.warn('FIELD ATLAS is using its static fallback:', error);
  document.body.classList.add('no-webgl');
  stationLabels.hidden = true;
  $('.exploration-hud').hidden = true;
  $('#quality-button').hidden = true;
  $('#control-hint').textContent = '当前浏览器未启用 WebGL 2；仍可通过索引浏览全部内容。';
  showToast('实时场景暂不可用，已切换为静态展示。');
}

window.__fieldAtlas = {
  selectStation,
  openPanel,
  getFound: () => [...found],
  getWebGLStatus: () => Boolean(world),
};
