// Установщики и обращения хранятся в основном репозитории, сайт опубликован отдельно.
const keliaRelease = {
  repository: 'eltanine/kelia',
  tag: 'v0.1.0',
  file: 'Kelia_0.1.0_x64-setup.exe',
  sum: 'a11ab53571f39b8d4fe96606f7f69e8ce144b36a45975b1497926b03d34e9b27',
  // Укажите публичную HTTPS-ссылку на сбор. Текст и кнопка изменятся во всех окнах поддержки.
  supportURL: ''
};

// Вложенная справка и страницы сайта ведут в один репозиторий.
function keliaRepository(){
  const repo=keliaRelease.repository;
  return /^[\w.-]+\/[\w.-]+$/.test(repo) ? "https://github.com/" + repo : "";
}
