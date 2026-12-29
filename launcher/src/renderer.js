const statusEl = document.getElementById('status');
const playButton = document.getElementById('play');
const loginButton = document.getElementById('login');
const ramSlider = document.getElementById('ram');
const ramValue = document.getElementById('ramValue');
const progress = document.getElementById('progress');
const progressLabel = document.getElementById('progressLabel');

ramSlider.addEventListener('input', () => { ramValue.textContent = ramSlider.value + ' GB'; });

loginButton.addEventListener('click', async () => {
  loginButton.disabled = true;
  statusEl.textContent = 'Открываем окно безопасного входа Microsoft…';
  const result = await window.tuuux.login();
  loginButton.disabled = false;
  if (result.ok) {
    loginButton.textContent = result.name;
    loginButton.classList.add('logged-in');
    playButton.disabled = false;
    statusEl.textContent = 'Аккаунт подключён. Можно запускать Minecraft.';
  } else {
    statusEl.textContent = result.error;
  }
});

playButton.addEventListener('click', async () => {
  playButton.disabled = true;
  progress.style.width = '4%';
  progressLabel.textContent = 'ПОДГОТОВКА КЛИЕНТА';
  statusEl.textContent = 'Запускаем TuuuxVisuals…';
  const result = await window.tuuux.launch({ ram: Number(ramSlider.value) * 1024 });
  if (!result.ok) {
    statusEl.textContent = result.error;
    playButton.disabled = false;
  }
});

window.tuuux.onStatus(data => {
  statusEl.textContent = data.text;
  if (data.kind === 'error' || data.text.includes('закрыт')) playButton.disabled = false;
});
window.tuuux.onProgress(data => {
  const labels = {
    launch_compute_download: 'ПРОВЕРКА ФАЙЛОВ',
    launch_install_loader: 'УСТАНОВКА FABRIC',
    launch_copy_assets: 'ПОДГОТОВКА РЕСУРСОВ',
    launch_extract_natives: 'РАСПАКОВКА БИБЛИОТЕК',
    launch_patch_loader: 'НАСТРОЙКА ЗАГРУЗЧИКА',
    launch_check_java: 'ПРОВЕРКА JAVA',
    launch_launch: 'ЗАПУСК MINECRAFT',
    download: 'ЗАГРУЗКА ФАЙЛОВ'
  };
  progressLabel.textContent = labels[data.step] || 'УСТАНОВКА';
  if (typeof data.percent === 'number') progress.style.width = Math.max(4, data.percent) + '%';
  else progress.style.width = '65%';
});
window.tuuux.onDownload(data => {
  progressLabel.textContent = 'ЗАГРУЗКА: ' + (data.filename || 'ФАЙЛЫ');
  if (typeof data.percent === 'number') progress.style.width = Math.max(4, data.percent) + '%';
});
