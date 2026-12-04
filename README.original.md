# AETHER — Premium Interactive Website

Готовый адаптивный one-page сайт с упором на premium motion design.

## Что внутри

- Three.js — интерактивная 3D-сцена и частицы в hero-блоке.
- GSAP + ScrollTrigger — анимации появления, параллакс, scroll choreography.
- Lenis — плавный скролл.
- Swiper — мобильная и desktop-галерея проектов.
- Splitting.js — посимвольная анимация заголовков.
- Vanilla Tilt — 3D hover-карточки.
- CSS glassmorphism, noise, aurora glow, bento grid, custom cursor, magnetic buttons.
- Полная адаптация под desktop / tablet / mobile.
- Поддержка `prefers-reduced-motion`.

## Как запустить

Самый простой способ:

1. Распакуй ZIP.
2. Открой папку в VS Code.
3. Используй расширение **Live Server** и открой `index.html`.

Можно и просто открыть `index.html`, но локальный сервер лучше для ES Modules (`Three.js`).

Без VS Code:

```bash
python -m http.server 8000
```

После этого открой в браузере `http://localhost:8000`.

## Где менять контент

- Тексты и секции: `index.html`
- Цвета, сетки, размеры, адаптив: `styles.css`
- Анимации, Three.js, Swiper: `script.js`

## Основные цвета

В начале `styles.css`:

```css
--bg: #07070a;
--text: #f5f3ee;
--lime: #c8ff3d;
--violet: #8f73ff;
--cyan: #5de5ff;
```

## Важно

Библиотеки подключены через CDN и версии зафиксированы. Для полной работы нужен интернет при открытии сайта.
