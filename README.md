# Сайт Кельи

[Открыть сайт](https://eltanine.github.io/kelia-site/) · [Репозиторий Кельи](https://github.com/eltanine/kelia) · [Руководство в PDF](guide/downloads/Kelia_0.1.0_RU.pdf) · [Скачать HTML с поиском](https://github.com/eltanine/kelia-site/raw/refs/heads/main/guide/downloads/Kelia_0.1.0_RU.html)

Здесь лежат страницы сайта, снимки Кельи и руководство. Код самого приложения закрыт.

В [GitHub Issues](https://github.com/eltanine/kelia/issues) можно задать вопрос или сообщить об ошибке. [Идеи для Кельи на GitHub](https://github.com/eltanine/kelia/discussions/categories/ideas) обсуждаем отдельно.

[Сообщить об ошибке в Telegram](https://t.me/keliacommunity/8) · [Оставить отзыв в Telegram](https://t.me/keliacommunity/16)

## Как устроен сайт

- `index.html` — главная страница с галереей, разделом «Философия создания» и ответами на частые вопросы.
- `screens.html` — примеры работы в Келье. Подписи и ссылки на инструкции хранятся в `screens.js`.
- `roadmap.html` — планы, сбор отзывов и вышедшие обновления (кнопка «Все обновления»).
- `social.html` — сообщество: Telegram-канал, Telegram-община и GitHub.
- `guide/` — руководство с поиском. В `guide/downloads/` лежат готовые HTML и PDF, которые можно открыть без интернета.

## Локальный просмотр

Откройте `index.html` в браузере. Для просмотра страниц не требуется сборка. При запуске с диска кнопка скачивания ищет установщик и файл контрольной суммы в соседней папке `Kelia-Releases/0.1.0/`. Остальные страницы и галерея работают и без этой папки.

## Публикация

GitHub Pages публикует сайт из корня ветки `main` в репозитории `kelia-site`. Стартовая страница и `.nojekyll` должны лежать в корне.

В `config.js` поле `repository` указывает на репозиторий выпусков `eltanine/kelia`. Оттуда сайт берёт установщик, контрольную сумму и адрес Issues. При обновлении версии меняются `tag`, `file` и `sum`. Сверьте номер, размер и описание выпуска на всех четырёх страницах, затем обновите справку и файлы для скачивания.

[Условия для сайта](LICENSE.txt) · [Условия использования Кельи](guide/terms.txt) · [Логотипы](assets/brand/) · [Лицензии на шрифт и значки](assets/licenses/)
