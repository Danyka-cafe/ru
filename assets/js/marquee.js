(function () {
    const track = document.querySelector('.marquee-track');
    if (!track) return;

    let isDragging = false;
    let startX = 0;
    let lastX = 0;
    let lastTime = 0;
    let velocity = 0; // px per ms
    let currentOffset = 0;
    let halfWidth = 0;

    let inertiaRafId = null;
    let resumeTimer = null;

    const FRICTION = 0.94;       // Затухание за кадр (0.90 — короче, 0.96 — длиннее)
    const MIN_VELOCITY = 0.02;   // Порог остановки инерции (px/ms)
    const RESUME_DELAY = 500;   // Пауза перед возвратом автопрокрутки (мс)

    function getCurrentTranslateX() {
      const style = window.getComputedStyle(track);
      const matrix = new DOMMatrixReadOnly(style.transform);
      return matrix.m41;
    }

    function normalizeOffset(val) {
      halfWidth = track.scrollWidth / 2;
      if (!halfWidth) return val;
      while (val > 0) val -= halfWidth;
      while (val < -halfWidth) val += halfWidth;
      return val;
    }

    function stopInertia() {
      if (inertiaRafId) {
        cancelAnimationFrame(inertiaRafId);
        inertiaRafId = null;
      }
    }

    function applyAnimationFromOffset(offset) {
      const norm = normalizeOffset(offset);
      track.style.setProperty('--manual-offset', `${norm}px`);
      track.style.transform = '';
      track.style.animation = '';
      return norm;
    }

    function runInertia(prevFrameTime) {
      const now = performance.now();
      const dt = Math.min(now - prevFrameTime, 32); // Защита от скачков при переключении вкладок

      currentOffset = normalizeOffset(currentOffset + velocity * dt);
      track.style.transform = `translate3d(${currentOffset}px, 0, 0)`;

      // Применяем затухание, нормализованное к 60fps
      velocity *= Math.pow(FRICTION, dt / 16.67);

      if (Math.abs(velocity) > MIN_VELOCITY) {
        inertiaRafId = requestAnimationFrame(() => runInertia(now));
      } else {
        inertiaRafId = null;
        currentOffset = applyAnimationFromOffset(currentOffset);
        resumeTimer = setTimeout(() => {
          track.classList.remove('is-paused');
        }, RESUME_DELAY);
      }
    }

    track.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      clearTimeout(resumeTimer);
      stopInertia();

      isDragging = true;
      const x = e.touches[0].clientX;
      startX = x;
      lastX = x;
      lastTime = performance.now();
      velocity = 0;

      currentOffset = normalizeOffset(getCurrentTranslateX());
      track.classList.add('is-paused');
      track.style.animation = 'none';
      track.style.transform = `translate3d(${currentOffset}px, 0, 0)`;
    }, { passive: true });

    track.addEventListener('touchmove', (e) => {
      if (!isDragging || e.touches.length !== 1) return;
      const now = performance.now();
      const x = e.touches[0].clientX;
      const dt = now - lastTime;

      if (dt > 0) {
        // Сглаживаем скорость, чтобы случайный микро-рывок в конце не портил инерцию
        const instantVelocity = (x - lastX) / dt;
        velocity = velocity * 0.4 + instantVelocity * 0.6;
      }

      lastX = x;
      lastTime = now;

      const dx = x - startX;
      const nextOffset = normalizeOffset(currentOffset + dx);
      track.style.transform = `translate3d(${nextOffset}px, 0, 0)`;
    }, { passive: true });

    function finishTouch(e) {
      if (!isDragging) return;
      isDragging = false;

      const touch = e.changedTouches && e.changedTouches[0];
      const finalX = touch ? touch.clientX : lastX;
      const dx = finalX - startX;
      currentOffset = normalizeOffset(currentOffset + dx);

      // Если палец замер перед отпусканием, обнуляем остаточную скорость
      if (performance.now() - lastTime > 80) {
        velocity = 0;
      }

      if (Math.abs(velocity) > MIN_VELOCITY) {
        inertiaRafId = requestAnimationFrame(() => runInertia(performance.now()));
      } else {
        currentOffset = applyAnimationFromOffset(currentOffset);
        resumeTimer = setTimeout(() => {
          track.classList.remove('is-paused');
        }, RESUME_DELAY);
      }
    }

    track.addEventListener('touchend', finishTouch);
    track.addEventListener('touchcancel', finishTouch);
  })();