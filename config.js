// Установщики и обращения хранятся в основном репозитории, сайт опубликован отдельно.
const keliaRelease = {
  repository: 'eltanine/kelia',
  tag: 'v0.1.0',
  file: 'Kelia_0.1.0_x64-setup.exe',
  sum: '1fc061bd0e34e2ef9231781420860a64fbe1142b12106dc1b79a3c13a0390bb1',
  // Укажите публичную HTTPS-ссылку на сбор. Текст и кнопка изменятся во всех окнах поддержки.
  supportURL: ''
};

// Вложенная справка и страницы сайта ведут в один репозиторий.
function keliaRepository(){
  const repo=keliaRelease.repository;
  return /^[\w.-]+\/[\w.-]+$/.test(repo) ? "https://github.com/" + repo : "";
}
