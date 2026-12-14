const $ = (id) => document.getElementById(id);

let use24Hour = true;
const timeFormatter = () => new Intl.DateTimeFormat(undefined, {
  hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: !use24Hour
});
const dateFormatter = new Intl.DateTimeFormat(undefined, {
  weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
});

function updateClock() {
  const now = new Date();
  const h = now.getHours(), m = now.getMinutes(), s = now.getSeconds();
  $('digitalTime').textContent = timeFormatter().format(now);
  $('dateLine').textContent = dateFormatter.format(now);
  $('hourHand').style.transform = `translateX(-50%) rotate(${(h % 12) * 30 + m * .5}deg)`;
  $('minuteHand').style.transform = `translateX(-50%) rotate(${m * 6 + s * .1}deg)`;
  $('secondHand').style.transform = `translateX(-50%) rotate(${s * 6}deg)`;

  $('timezone').textContent = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local timezone';
  $('dayName').textContent = new Intl.DateTimeFormat(undefined, {weekday:'long'}).format(now);
  const start = new Date(now.getFullYear(), 0, 0);
  const day = Math.floor((now - start) / 86400000);
  $('dayOfYear').textContent = `${day} / 365`;
  const jan1 = new Date(now.getFullYear(), 0, 1);
  $('weekNumber').textContent = Math.ceil((((now - jan1) / 86400000) + jan1.getDay() + 1) / 7);
  const offset = -now.getTimezoneOffset();
  $('utcOffset').textContent = `UTC${offset >= 0 ? '+' : '−'}${String(Math.floor(Math.abs(offset)/60)).padStart(2,'0')}:${String(Math.abs(offset)%60).padStart(2,'0')}`;
}
updateClock();
setInterval(updateClock, 250);

$('formatButton').addEventListener('click', () => {
  use24Hour = !use24Hour;
  $('formatButton').textContent = use24Hour ? 'Use 12-hour time' : 'Use 24-hour time';
  updateClock();
});

$('themeButton').addEventListener('click', () => {
  document.body.classList.toggle('light');
  $('themeButton').textContent = document.body.classList.contains('light') ? '☾' : '☼';
});

document.querySelectorAll('.tab').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(tab => tab.classList.toggle('active', tab === button));
    ['clock','stopwatch','timer'].forEach(name => {
      $(`${name}Panel`).classList.toggle('hidden', name !== button.dataset.tab);
    });
  });
});

// Stopwatch
let stopwatchRunning = false, stopwatchStart = 0, elapsed = 0, stopwatchInterval = null, lapCount = 0;
function formatStopwatch(ms) {
  const centiseconds = Math.floor(ms / 10) % 100;
  const seconds = Math.floor(ms / 1000) % 60;
  const minutes = Math.floor(ms / 60000);
  return `${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}.${String(centiseconds).padStart(2,'0')}`;
}
function renderStopwatch() {
  const current = elapsed + (stopwatchRunning ? Date.now() - stopwatchStart : 0);
  $('stopwatchDisplay').textContent = formatStopwatch(current);
}
$('startStopwatch').addEventListener('click', () => {
  if (stopwatchRunning) {
    elapsed += Date.now() - stopwatchStart;
    stopwatchRunning = false;
    clearInterval(stopwatchInterval);
    $('startStopwatch').textContent = 'Resume';
  } else {
    stopwatchStart = Date.now();
    stopwatchRunning = true;
    stopwatchInterval = setInterval(renderStopwatch, 30);
    $('startStopwatch').textContent = 'Pause';
  }
  $('lapButton').disabled = !stopwatchRunning;
  renderStopwatch();
});
$('resetStopwatch').addEventListener('click', () => {
  stopwatchRunning = false; clearInterval(stopwatchInterval); elapsed = 0; lapCount = 0;
  $('startStopwatch').textContent = 'Start'; $('lapButton').disabled = true;
  $('laps').innerHTML = ''; renderStopwatch();
});
$('lapButton').addEventListener('click', () => {
  if (!stopwatchRunning) return;
  lapCount++;
  const li = document.createElement('li');
  const current = elapsed + Date.now() - stopwatchStart;
  li.innerHTML = `<span>Lap ${lapCount}</span><strong>${formatStopwatch(current)}</strong>`;
  $('laps').prepend(li);
});

// Countdown timer
let timerRemaining = 0, timerInterval = null, timerRunning = false;
function formatTimer(total) {
  const h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), s = total % 60;
  return [h,m,s].map(n => String(n).padStart(2,'0')).join(':');
}
function showTimer() { $('timerDisplay').textContent = formatTimer(timerRemaining); }
function stopTimer(message) {
  clearInterval(timerInterval); timerRunning = false;
  $('timerStart').textContent = 'Start timer';
  $('timerMessage').textContent = message;
}
$('timerStart').addEventListener('click', () => {
  if (timerRunning) {
    stopTimer('Timer paused. Press Start timer to continue.');
    return;
  }
  if (timerRemaining <= 0) {
    const h = Math.max(0, Number($('timerHours').value) || 0);
    const m = Math.min(59, Math.max(0, Number($('timerMinutes').value) || 0));
    const s = Math.min(59, Math.max(0, Number($('timerSeconds').value) || 0));
    timerRemaining = h * 3600 + m * 60 + s;
  }
  if (timerRemaining <= 0) {
    $('timerMessage').textContent = 'Enter a duration greater than zero.';
    return;
  }
  timerRunning = true;
  $('timerStart').textContent = 'Pause timer';
  $('timerMessage').textContent = 'Timer is running…';
  showTimer();
  timerInterval = setInterval(() => {
    timerRemaining--;
    showTimer();
    if (timerRemaining <= 0) {
      stopTimer('Time is up!');
      $('timerMessage').textContent = 'Time is up! You can start another timer.';
      alert('Timer finished!');
    }
  }, 1000);
});
$('timerReset').addEventListener('click', () => {
  stopTimer('Timer reset. Set a time and start the countdown.');
  timerRemaining = 0;
  $('timerHours').value = 0; $('timerMinutes').value = 5; $('timerSeconds').value = 0;
  showTimer();
});
showTimer();
