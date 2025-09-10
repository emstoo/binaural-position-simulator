// --- DOM elements and global variables ---
const fileInput = document.getElementById("file-input");
const playButton = document.getElementById("play-button");
const pauseButton = document.getElementById("pause-button");
const resetButton = document.getElementById("reset-button");
const warning = document.getElementById("warning");
const seekBar = document.getElementById("seek-bar");
const timeDisplayCurrent = document.getElementById("time-display-current");
const timeDisplayDuration = document.getElementById("time-display-duration");
const timeInput = document.getElementById("time-input");
const videoToggleContainer = document.getElementById("video-toggle-container");
const videoToggle = document.getElementById("video-toggle");
const rolloffGroup = document.getElementById("rolloff-group");

let videoPlayer = document.getElementById("video-player");
let audioContext, sourceNode, pannerL, pannerR, audioBuffer;
let isPlaying = false,
  mediaType = null,
  mediaDuration = 0;
let animationFrameId;
let playbackState = { startTime: 0, offset: 0 };
let currentRolloffFactor = 2.5;

// --- p5.js rendering and interaction ---
const sketch = (p) => {
  const canvasWidth = 500,
    canvasHeight = 500;
  const GRID_UNITS = 100;
  const VISUAL_GRID_CELLS = 10;
  let SCALE = canvasWidth / GRID_UNITS;
  const MOVEMENT_SPEED = 1;
  let head, soundSourceL, soundSourceR;
  let selectedSource = null;
  p.setup = () => {
    const container = document.getElementById("canvas-container");
    const canvas = p.createCanvas(
      container.clientWidth,
      container.clientHeight
    );
    canvas.parent("canvas-container");
    SCALE = container.clientWidth / GRID_UNITS;
    const centerX = GRID_UNITS / 2,
      quarterX = GRID_UNITS / 4;
    head = { gridX: centerX, gridY: centerX, size: 10 * SCALE };
    const initialL = {
      gridX: quarterX,
      gridY: centerX,
      size: 6 * SCALE,
      color: [0, 170, 255],
      label: "L",
    };
    const initialR = {
      gridX: GRID_UNITS - quarterX,
      gridY: centerX,
      size: 6 * SCALE,
      color: [255, 80, 80],
      label: "R",
    };
    soundSourceL = { ...initialL, dragging: !1 };
    soundSourceR = { ...initialR, dragging: !1 };
    window.resetPositions = () => {
      soundSourceL.gridX = initialL.gridX;
      soundSourceL.gridY = initialL.gridY;
      soundSourceR.gridX = initialR.gridX;
      soundSourceR.gridY = initialR.gridY;
      selectedSource = null;
    };
  };
  p.windowResized = () => {
    const container = document.getElementById("canvas-container");
    p.resizeCanvas(container.clientWidth, container.clientHeight);
    SCALE = container.clientWidth / GRID_UNITS;
    head.size = 10 * SCALE;
    soundSourceL.size = 6 * SCALE;
    soundSourceR.size = 6 * SCALE;
  };
  p.draw = () => {
    p.clear();
    drawGrid();
    handleContinuousMovement();
    const headPx = { x: head.gridX * SCALE, y: head.gridY * SCALE };
    p.push();
    p.translate(headPx.x, headPx.y);
    p.fill(200);
    p.stroke(0);
    p.strokeWeight(1);
    p.ellipse(0, 0, head.size, head.size);
    p.triangle(
      0,
      -head.size * 0.4,
      -head.size * 0.15,
      -head.size * 0.6,
      head.size * 0.15,
      -head.size * 0.6
    );
    p.pop();
    drawSoundSource(soundSourceL);
    drawSoundSource(soundSourceR);
    updatePannerPositions();
  };
  function handleContinuousMovement() {
    if (!selectedSource) return;
    if (p.keyIsDown(p.UP_ARROW)) selectedSource.gridY -= MOVEMENT_SPEED;
    if (p.keyIsDown(p.DOWN_ARROW)) selectedSource.gridY += MOVEMENT_SPEED;
    if (p.keyIsDown(p.LEFT_ARROW)) selectedSource.gridX -= MOVEMENT_SPEED;
    if (p.keyIsDown(p.RIGHT_ARROW)) selectedSource.gridX += MOVEMENT_SPEED;
    selectedSource.gridX = p.constrain(selectedSource.gridX, 0, GRID_UNITS);
    selectedSource.gridY = p.constrain(selectedSource.gridY, 0, GRID_UNITS);
  }
  p.keyPressed = () => {
    if (
      [p.UP_ARROW, p.DOWN_ARROW, p.LEFT_ARROW, p.RIGHT_ARROW].includes(
        p.keyCode
      )
    )
      return false;
  };
  function drawGrid() {
    p.stroke(255, 255, 255, 40);
    p.strokeWeight(1);
    const e = p.width / VISUAL_GRID_CELLS;
    for (let t = 0; t <= VISUAL_GRID_CELLS; t++)
      p.line(t * e, 0, t * e, p.height), p.line(0, t * e, p.width, t * e);
  }
  function drawSoundSource(e) {
    const t = e.gridX * SCALE,
      o = e.gridY * SCALE;
    p.strokeWeight(e === selectedSource ? 4 : 1);
    p.stroke(e === selectedSource ? "#00aaff" : 0);
    p.fill(e.color);
    p.ellipse(t, o, e.size, e.size);
    p.fill(255);
    p.noStroke();
    p.textAlign(p.CENTER, p.CENTER);
    p.textSize(e.size * 0.5);
    p.text(e.label, t, o);
  }
  function updatePannerPositions() {
    const e = GRID_UNITS / 2;
    if (pannerL) {
      pannerL.positionX.value = (soundSourceL.gridX - head.gridX) / e;
      pannerL.positionZ.value = (soundSourceL.gridY - head.gridY) / e;
    }
    if (pannerR) {
      pannerR.positionX.value = (soundSourceR.gridX - head.gridX) / e;
      pannerR.positionZ.value = (soundSourceR.gridY - head.gridY) / e;
    }
  }
  p.mousePressed = () => {
    if (
      p.mouseX < 0 ||
      p.mouseY < 0 ||
      p.mouseX > p.width ||
      p.mouseY > p.height
    )
      return;
    const e = p.mouseX / SCALE,
      t = p.mouseY / SCALE,
      o = soundSourceL.size / SCALE / 2;
    if (p.dist(e, t, soundSourceL.gridX, soundSourceL.gridY) < o) {
      selectedSource = soundSourceL;
      soundSourceL.dragging = !0;
    } else if (p.dist(e, t, soundSourceR.gridX, soundSourceR.gridY) < o) {
      selectedSource = soundSourceR;
      soundSourceR.dragging = !0;
    } else {
      selectedSource = null;
    }
  };
  p.mouseReleased = () => {
    soundSourceL.dragging = false;
    soundSourceR.dragging = false;
  };
  p.mouseDragged = () => {
    if (soundSourceL.dragging) {
      soundSourceL.gridX = p.constrain(p.mouseX / SCALE, 0, GRID_UNITS);
      soundSourceL.gridY = p.constrain(p.mouseY / SCALE, 0, GRID_UNITS);
    } else if (soundSourceR.dragging) {
      soundSourceR.gridX = p.constrain(p.mouseX / SCALE, 0, GRID_UNITS);
      soundSourceR.gridY = p.constrain(p.mouseY / SCALE, 0, GRID_UNITS);
    }
  };
};
new p5(sketch);

// --- Helper functions ---
function formatTime(seconds) {
  const min = Math.floor(seconds / 60);
  const sec = Math.floor(seconds % 60);
  return `${min}:${sec.toString().padStart(2, "0")}`;
}
function parseTime(timeString) {
  const parts = timeString.split(":").map(Number);
  if (parts.some(isNaN)) return NaN;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 1) return parts[0];
  return NaN;
}

function createPanner() {
  const panner = audioContext.createPanner();
  panner.panningModel = "HRTF";
  panner.distanceModel = "inverse";
  panner.refDistance = 0.5;
  panner.rolloffFactor = currentRolloffFactor;
  panner.maxDistance = 10000;
  return panner;
}
function seekTo(time) {
  const seekTime = Math.max(0, Math.min(time, mediaDuration));
  seekBar.value = seekTime;
  timeDisplayCurrent.textContent = formatTime(seekTime);
  if (mediaType === "video") videoPlayer.currentTime = seekTime;
  if (mediaType === "audio") {
    playbackState.offset = seekTime;
    if (isPlaying) playAudio(seekTime);
  }
}

// --- UI update loop and reset ---
async function resetAll() {
  if (animationFrameId) cancelAnimationFrame(animationFrameId);
  if (sourceNode) {
    try {
      sourceNode.disconnect();
    } catch (e) {
      console.warn("Could not disconnect source node:", e);
    }
  }
  if (audioContext && audioContext.state !== "closed") {
    await audioContext.close();
  }
  isPlaying = !1;
  audioBuffer = null;
  mediaType = null;
  mediaDuration = 0;
  playbackState = { startTime: 0, offset: 0 };
  sourceNode = null;
  audioContext = null;
  playButton.disabled = !0;
  pauseButton.disabled = !0;
  seekBar.disabled = !0;
  seekBar.value = 0;
  timeDisplayCurrent.textContent = "0:00";
  timeDisplayDuration.textContent = "0:00";
  timeInput.disabled = !0;
  timeInput.value = "";
  videoToggleContainer.style.display = "none";
  videoToggle.checked = !1;
  const canvasContainer = document.getElementById("canvas-container");
  const oldVideoPlayer = document.getElementById("video-player");
  const newVideoPlayer = document.createElement("video");
  newVideoPlayer.id = "video-player";
  if (oldVideoPlayer) {
    canvasContainer.replaceChild(newVideoPlayer, oldVideoPlayer);
  } else {
    canvasContainer.prepend(newVideoPlayer);
  }
  videoPlayer = newVideoPlayer;
  const styles = getComputedStyle(document.documentElement);
  document.getElementById("canvas-container").style.backgroundColor =
    styles.getPropertyValue("--grid-bg-color");
}
function updateUI() {
  let e = 0;
  if (mediaType === "video") e = videoPlayer.currentTime;
  else if (mediaType === "audio" && isPlaying && audioContext)
    (e =
      audioContext.currentTime -
      playbackState.startTime +
      playbackState.offset) >= mediaDuration &&
      ((e = mediaDuration), pauseButton.click());
  else e = playbackState.offset;
  seekBar.value = e;
  timeDisplayCurrent.textContent = formatTime(e);
  if (isPlaying) animationFrameId = requestAnimationFrame(updateUI);
}

// --- File loading and audio playback logic ---
fileInput.addEventListener("change", async (e) => {
  const t = e.target.files[0];
  if (!t) return;
  await resetAll();
  warning.textContent = "Loading file...";
  try {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
    pannerL = createPanner();
    pannerR = createPanner();
    const o = audioContext.createChannelSplitter(2);
    o.connect(pannerL, 0);
    o.connect(pannerR, 1);
    pannerL.connect(audioContext.destination);
    pannerR.connect(audioContext.destination);
    if (t.type.startsWith("video/")) {
      mediaType = "video";
      videoPlayer.src = URL.createObjectURL(t);
      sourceNode = audioContext.createMediaElementSource(videoPlayer);
      sourceNode.connect(o);
      videoPlayer.onloadedmetadata = () => {
        mediaDuration = videoPlayer.duration;
        seekBar.max = mediaDuration;
        seekBar.disabled = !1;
        playButton.disabled = !1;
        timeInput.disabled = !1;
        timeDisplayDuration.textContent = formatTime(mediaDuration);
        warning.textContent = "";
        videoToggleContainer.style.display = "flex";
      };
    } else {
      mediaType = "audio";
      audioBuffer = await audioContext.decodeAudioData(await t.arrayBuffer());
      audioBuffer.numberOfChannels < 2
        ? (o.disconnect(pannerR, 1),
          o.connect(pannerR, 0),
          (warning.textContent = "A mono file was loaded."))
        : (warning.textContent = "");
      mediaDuration = audioBuffer.duration;
      seekBar.max = mediaDuration;
      seekBar.disabled = !1;
      playButton.disabled = !1;
      timeInput.disabled = !1;
      timeDisplayDuration.textContent = formatTime(mediaDuration);
    }
  } catch (n) {
    (warning.textContent = "An error occurred while processing the file."),
      console.error(n);
  }
});
function playAudio(e = 0) {
  if (!audioBuffer) return;
  sourceNode && sourceNode.stop && sourceNode.stop();
  sourceNode = audioContext.createBufferSource();
  sourceNode.buffer = audioBuffer;
  const t = audioContext.createChannelSplitter(2);
  t.connect(pannerL, 0);
  t.connect(pannerR, audioBuffer.numberOfChannels > 1 ? 1 : 0);
  sourceNode.connect(t);
  playbackState.startTime = audioContext.currentTime;
  playbackState.offset = e;
  sourceNode.start(0, e);
}

// --- Event listeners ---
playButton.addEventListener("click", () => {
  if (!mediaType || isPlaying) return;
  audioContext.resume();
  isPlaying = !0;
  mediaType === "video" ? videoPlayer.play() : playAudio(playbackState.offset);
  playButton.disabled = !0;
  pauseButton.disabled = !1;
  updateUI();
});
pauseButton.addEventListener("click", () => {
  if (!isPlaying) return;
  isPlaying = !1;
  mediaType === "video"
    ? videoPlayer.pause()
    : ((playbackState.offset +=
        audioContext.currentTime - playbackState.startTime),
      sourceNode && sourceNode.stop());
  playButton.disabled = !1;
  pauseButton.disabled = !0;
  cancelAnimationFrame(animationFrameId);
});
seekBar.addEventListener("input", () => seekTo(parseFloat(seekBar.value)));
seekBar.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    e.preventDefault();
    const t = parseFloat(seekBar.value);
    const o = e.key === "ArrowRight" ? t + 10 : t - 10;
    seekTo(o);
  }
});
timeInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    const t = parseTime(e.target.value);
    if (!isNaN(t)) {
      seekTo(t);
      e.target.blur();
    } else {
      e.target.style.backgroundColor = "#FFDDDD";
      setTimeout(() => {
        e.target.style.backgroundColor = "";
      }, 500);
    }
  }
});
resetButton.addEventListener("click", () => {
  if (window.resetPositions) window.resetPositions();
});
videoToggle.addEventListener("change", () => {
  const canvasContainer = document.getElementById("canvas-container");
  const styles = getComputedStyle(document.documentElement);
  if (videoToggle.checked) {
    videoPlayer.style.display = "block";
    canvasContainer.style.backgroundColor = "transparent";
  } else {
    videoPlayer.style.display = "none";
    canvasContainer.style.backgroundColor =
      styles.getPropertyValue("--grid-bg-color");
  }
});

// --- Rolloff buttons event listeners ---
rolloffGroup.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  // Update UI
  rolloffGroup.querySelector(".active").classList.remove("active");
  button.classList.add("active");

  // Update values
  currentRolloffFactor = parseFloat(button.dataset.rolloff);

  // If panners exist, apply values immediately
  if (pannerL && pannerR) {
    pannerL.rolloffFactor.value = currentRolloffFactor;
    pannerR.rolloffFactor.value = currentRolloffFactor;
  }
});
