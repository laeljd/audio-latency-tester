// Funções básicas para iniciar o teste de latência com input do mouse/teclado

// Array de sons disponíveis
const soundFiles = [
    './src/boom.mp3',
    './src/key-1.mp3',
    './src/key-2.mp3',
    './src/key-3.mp3',
    './src/key-4.mp3',
    './src/key-5.mp3',
    './src/mouse-1.mp3',
    './src/mouse-2.mp3',
    './src/mouse-3.mp3',
];

// Carrega todos os áudios em buffer
const audioBuffers = new Array(soundFiles.length);

// Valores padrão iniciais
const DEFAULT_BPM = 120;
const DEFAULT_BEAT_COUNT = 10;
const DEFAULT_SOUND = soundFiles[0];

let globalVolume = 0.8;
let gainNode = null;
let testStarted = false;
let audioContext;
let audioBuffer;
let audioSource;
let startTimestamp = null;
let selectedSound = './src/boom.mp3'; // Pode ser alterado conforme seleção
let beatCount = DEFAULT_BEAT_COUNT;
let bpm = DEFAULT_BPM;
let latencyHistory = [];
let latencyAvgHistory = [];


window.addEventListener('DOMContentLoaded', () => {
    // Volume slider setup
    const volumeSlider = document.getElementById('volume-slider');
    const volumeValue = document.getElementById('volume-value');
    if (volumeSlider && volumeValue) {
        volumeValue.textContent = volumeSlider.value + '%';
        volumeSlider.addEventListener('input', (e) => {
            const val = parseInt(e.target.value);
            volumeValue.textContent = val + '%';
            setVolume(val / 100);
        });
        setVolume(volumeSlider.value / 100);
    }

    // Define valores padrão nos inputs
    const bpmInput = document.getElementById('bpm');
    if (bpmInput) bpmInput.value = DEFAULT_BPM;
    const beatCountInput = document.getElementById('beatCount');
    if (beatCountInput) beatCountInput.value = DEFAULT_BEAT_COUNT;

    // Atualiza beatCount ao mudar o campo
    // Reserva espaço do botão de parar
    const stopBtn = document.getElementById('stop');
    if (stopBtn) {
        stopBtn.style.visibility = 'hidden';
        stopBtn.style.display = 'block';
    }
    // Adiciona evento ao botão de parar
    if (stopBtn) {
        stopBtn.addEventListener('click', () => {
            stopAudio();
        });
    }
    if (beatCountInput) {
        beatCountInput.addEventListener('input', (e) => {
            const val = parseInt(e.target.value);
            beatCount = isNaN(val) ? DEFAULT_BEAT_COUNT : val;
        });
    }

    // Seleciona o som0 visualmente
    const sound0Btn = document.getElementById('sound0');
    if (sound0Btn) sound0Btn.classList.add('bg-cyan-900');

    // Define o som selecionado
    selectedSound = DEFAULT_SOUND;

    // Inicializa o painel lateral
    setupSidePanelToggle('side-panel-right');
    setupSidePanelToggle('side-panel-left', -1);

    // Pré-carrega todos os sons
    preloadAllSounds();

    // Função para trocar som ao clicar nos botões
    for (let i = 0; i < soundFiles.length; i++) {
        const btn = document.getElementById('sound' + i);
        if (btn) {
            btn.addEventListener('click', async () => {
                stopAudio();

                selectedSound = soundFiles[i];
                // Destaca visualmente o botão ativo
                for (let j = 0; j < soundFiles.length; j++) {
                    const otherBtn = document.getElementById('sound' + j);
                    if (otherBtn) {
                        otherBtn.classList.remove('bg-cyan-900');
                    }
                }
                btn.classList.add('bg-cyan-900');

                audioBuffer = await loadAudio(selectedSound);
                playLoop(audioBuffer, false);
            });
        }
    }
});

// Carrega o áudio selecionado (usando buffer pré-carregado se possível)
async function loadAudio(urlOrIndex) {
    if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
    // Se for índice, retorna buffer já carregado
    if (typeof urlOrIndex === 'number' && audioBuffers[urlOrIndex]) {
        return audioBuffers[urlOrIndex];
    }
    // Se for string, busca o índice
    const idx = soundFiles.indexOf(urlOrIndex);
    if (idx !== -1 && audioBuffers[idx]) {
        return audioBuffers[idx];
    }
    // Fallback: carrega do zero
    const response = await fetch(urlOrIndex);
    const arrayBuffer = await response.arrayBuffer();
    return await audioContext.decodeAudioData(arrayBuffer);
}

// Reproduz o áudio em loop e retorna o timestamp de início
function playLoop(buffer, loop) {
    if (audioSource) audioSource.stop();
    audioSource = audioContext.createBufferSource();
    audioSource.buffer = buffer;
    audioSource.loop = loop;
    if (!gainNode) {
        gainNode = audioContext.createGain();
        gainNode.connect(audioContext.destination);
    }
    audioSource.connect(gainNode);
    gainNode.gain.value = globalVolume;
    audioSource.start();
    startTimestamp = audioContext.currentTime * 1000; // ms
}

// Para o áudio
function stopAudio() {
    if (audioSource) audioSource.stop();

    const stopBtn = document.getElementById('stop');
    if (stopBtn) stopBtn.style.visibility = 'hidden';

    testStarted = false;
}

// Inicia o teste ao detectar input
async function startTest() {
    if (testStarted) return;

    const stopBtn = document.getElementById('stop');
    if (stopBtn) stopBtn.style.visibility = 'visible';

    testStarted = true;
    audioBuffer = await loadAudio(selectedSound);
    playLoop(audioBuffer, true);
}

// Calcula a diferença entre input e início do áudio
function handleInput(eventType) {
    if (!testStarted) return;
    const now = audioContext.currentTime * 1000;
    const latency = now - startTimestamp;
    // logLatency(eventType, latency);
    const audioPos = getAudioPosition(now);
    // Atualiza valor em tela
    const latencyEl = document.getElementById('latency');
    if (latencyEl && audioPos !== null) {
        latencyEl.textContent = audioPos.toFixed(2) + ' ms';
    }

    // Calcula média dos últimos X registros usando função
    const avg = updateLatencyAvg(audioPos);
    const latencyAvgEl = document.getElementById('latencyAvg');
    if (latencyAvgEl) {
        latencyAvgEl.textContent = avg.toFixed(2) + ' ms';
    }
}

// Mapeia eventos do botão Tap
const tapBtn = document.getElementById('tap-zone');
if (tapBtn) {
    tapBtn.addEventListener('mousedown', () => {
        if (!testStarted) startTest();
        handleInput('mouse');
    });
    tapBtn.addEventListener('touchstart', () => {
        if (!testStarted) startTest();
        handleInput('touch');
    });
}

// Mapeia eventos do teclado global
window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        stopAudio();
        return;
    }
    if (!testStarted) {
        if (e.key === 'Enter') {
            startTest();
        }
        return;
    }
    handleInput('keyboard');
});

// Função para logar latência
function logLatency(eventType, latency) {
    console.log(`[${eventType}] Latency: ${latency.toFixed(2)} ms`);
}

// Função para obter posição atual do áudio em ms
function getAudioPosition(now) {
    if (!audioContext || !audioBuffer || !startTimestamp) return null;
    const elapsed = now - startTimestamp; // ms desde o início
    const durationMs = audioBuffer.duration * 1000; // duração do áudio em ms
    const positionMs = elapsed % durationMs; // posição atual dentro do ciclo
    return positionMs;
}

// Função para abrir/fechar painel lateral
function setupSidePanelToggle(id, side = 1) {
    const sidePanelToggle = document.getElementById(`${id}-toggle`);
    const sidePanel = document.getElementById(id);
    let panelOpen = false;
    if (!sidePanelToggle || !sidePanel) return;

    sidePanelToggle.addEventListener('click', () => {
        panelOpen = !panelOpen;
        if (panelOpen) {
            // fase instantânea: -48 → 0
            sidePanel.classList.add("transition-none");
            side > 0 ?
                sidePanel.style.left = "0" :
                sidePanel.style.right = "0";

            setTimeout(() => {
                sidePanel.classList.remove("transition-none");
                sidePanel.classList.add("transition-all", "duration-300");
                sidePanel.style.width = '320px';
                sidePanel.style.opacity = '1';
                side > 0 ?
                    sidePanelToggle.style.left = '320px' :
                    sidePanelToggle.style.right = '320px';
            }, 50);
        } else {
            sidePanel.style.width = '0';
            sidePanel.style.opacity = '0';
            side > 0 ?
                sidePanelToggle.style.left = '0' :
                sidePanelToggle.style.right = '0';

            // fase instantânea: 0 → -48
            setTimeout(() => {
                sidePanel.classList.add("transition-none");
                side > 0 ?
                    sidePanel.style.left = `${-48 * side}px` :
                    sidePanel.style.right = `${-48 * side}px`;
                sidePanel.classList.remove("transition-none");
                sidePanel.classList.add("transition-all", "duration-300");
            }, 300); // igual ao duration-300
        }
    });
}


async function preloadAllSounds() {
    if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
    for (let i = 0; i < soundFiles.length; i++) {
        try {
            const response = await fetch(soundFiles[i]);
            const arrayBuffer = await response.arrayBuffer();
            audioBuffers[i] = await audioContext.decodeAudioData(arrayBuffer);
        } catch (e) {
            console.warn('Erro ao carregar som', i, soundFiles[i], e);
            audioBuffers[i] = null;
        }
    }
}

// Função para calcular média dos últimos X latências
function updateLatencyAvg(newLatency) {
    latencyHistory.push(newLatency);

    let count = beatCount;

    if (latencyHistory.length < beatCount) count = latencyHistory.length;

    const lasts = latencyHistory.slice(-count);
    const avg = lasts.length > 0 ? lasts.reduce((a, b) => a + b, 0) / lasts.length : 0;
    latencyAvgHistory.push(avg);

    return avg;
}

// Função para definir volume global dos sons
function setVolume(vol) {
    globalVolume = Math.max(0, Math.min(1, vol));
    if (audioContext) {
        if (!gainNode) {
            gainNode = audioContext.createGain();
            gainNode.connect(audioContext.destination);
        }
        gainNode.gain.value = globalVolume;
    }
}