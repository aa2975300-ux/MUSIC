/*
  CONNECTOR / A+B=VOICE interactive webpage
  ------------------------------------------------------------
  修改重點：
  1. 要換音檔：把 assets/audio/industry01.wav 換成你的 mp3/wav，並修改 audio 欄位。
  2. 要調整「點這裡」位置：修改 x / y 百分比。x=左到右，y=上到下。
  3. 要新增更多可點連接件：在對應 panelId 的 hotspots 陣列多加一筆資料。
*/

const panels = [
  {
    panelId: 'industry01',
    title: 'Industry A｜木質 / 紙材連接件聲音',
    audio: 'assets/audio/01.mp3',
    fallbackProfile: 'wood',
    hotspots: [
      { x: 32, y: 53, label: '點這裡', description: '播放木質連接件聲音' }
    ]
  },
  {
    panelId: 'industry02',
    title: 'Industry B｜管件 / 接頭連接件聲音',
    audio: 'assets/audio/02.mp3',
    fallbackProfile: 'pipe',
    hotspots: [
      { x: 47, y: 40, label: '點這裡', description: '播放管件連接件聲音' }
    ]
  },
  {
    panelId: 'industry03',
    title: 'Industry C｜五金 / 金屬連接件聲音',
    audio: 'assets/audio/03.mp3',
    fallbackProfile: 'metal',
    hotspots: [
      { x: 58, y: 43, label: '點這裡', description: '播放金屬連接件聲音' }
    ]
  },
  {
    panelId: 'industry04',
    title: 'Industry D｜織帶 / 鈕扣連接件聲音',
    audio: 'assets/audio/04.mp3',
    fallbackProfile: 'textile',
    hotspots: [
      { x: 61, y: 44, label: '點這裡', description: '播放織帶連接件聲音' }
    ]
  }
];

const template = document.querySelector('#hotspotTemplate');
const statusBox = document.querySelector('#soundStatus');
const guideButton = document.querySelector('#guideButton');
const guidePanel = document.querySelector('#guidePanel');
const closeGuide = document.querySelector('#closeGuide');

let currentAudio = null;
let audioContext = null;
let currentTimeout = null;

function renderHotspots() {
  panels.forEach(panelConfig => {
    const panel = document.querySelector(`[data-panel="${panelConfig.panelId}"]`);
    if (!panel) return;

    panelConfig.hotspots.forEach((hotspot, index) => {
      const node = template.content.firstElementChild.cloneNode(true);
      node.style.setProperty('--x', `${hotspot.x}%`);
      node.style.setProperty('--y', `${hotspot.y}%`);
      node.querySelector('.hotspot-label').textContent = hotspot.label || '點這裡';
      node.setAttribute('aria-label', hotspot.description || panelConfig.title);
      node.dataset.panelId = panelConfig.panelId;
      node.dataset.index = String(index);
      node.addEventListener('click', () => playConnector(panelConfig, node));
      panel.appendChild(node);
    });
  });
}

function resetPlayingState() {
  document.querySelectorAll('.poster-panel, .connector-hotspot, .sound-status').forEach(el => {
    el.classList.remove('is-playing');
  });
  window.clearTimeout(currentTimeout);
}

function playConnector(panelConfig, hotspotNode) {
  resetPlayingState();

  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }

  const panel = document.querySelector(`[data-panel="${panelConfig.panelId}"]`);
  panel?.classList.add('is-playing');
  hotspotNode.classList.add('is-playing');
  statusBox.classList.add('is-playing');
  statusBox.querySelector('span:last-child').textContent = `播放中：${panelConfig.title} → A + B = VOICE`;

  currentAudio = new Audio(panelConfig.audio);
  currentAudio.volume = 0.92;
  currentAudio.play().catch(() => playFallbackSound(panelConfig.fallbackProfile));
  currentAudio.onended = () => {
    statusBox.querySelector('span:last-child').textContent = '播放完成。可以點擊下一個連接件。';
    resetPlayingState();
  };

  currentTimeout = window.setTimeout(() => {
    if (panel?.classList.contains('is-playing')) {
      statusBox.querySelector('span:last-child').textContent = '播放完成。可以點擊下一個連接件。';
      resetPlayingState();
    }
  }, 3400);
}

function playFallbackSound(profile) {
  audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
  const now = audioContext.currentTime;

  const profiles = {
    wood: [220, 277, 330, 247],
    pipe: [196, 392, 262, 523],
    metal: [392, 784, 554, 1046],
    textile: [174, 261, 349, 220]
  };
  const notes = profiles[profile] || profiles.wood;

  notes.forEach((freq, i) => {
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = profile === 'metal' ? 'triangle' : 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, now + i * 0.24);
    gain.gain.exponentialRampToValueAtTime(0.22, now + i * 0.24 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.24 + 0.42);
    osc.connect(gain).connect(audioContext.destination);
    osc.start(now + i * 0.24);
    osc.stop(now + i * 0.24 + 0.45);
  });
}

function toggleGuide(forceOpen) {
  const shouldOpen = typeof forceOpen === 'boolean' ? forceOpen : guidePanel.hidden;
  guidePanel.hidden = !shouldOpen;
  guideButton.setAttribute('aria-expanded', String(shouldOpen));
}

guideButton.addEventListener('click', () => toggleGuide());
closeGuide.addEventListener('click', () => toggleGuide(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') toggleGuide(false);
});

renderHotspots();

// --- 控制影片開場按鈕點擊進入 ---
document.addEventListener('DOMContentLoaded', () => {
  const enterBtn = document.querySelector('#enterBtn');
  const introScreen = document.querySelector('#intro-screen');

  if (enterBtn && introScreen) {
    enterBtn.addEventListener('click', () => {
      // 點擊後淡出開場畫面
      introScreen.classList.add('fade-out');
      
      // 動畫結束後移除元素
      setTimeout(() => {
        introScreen.remove();
      }, 800);
    });
  }
});
