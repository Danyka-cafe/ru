document.addEventListener('DOMContentLoaded', () => {
  const track = document.getElementById('galleryTrack');
  const viewport = document.getElementById('galleryViewport');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const items = document.querySelectorAll('.gallery-item');

  let currentIndex = 0;
  const totalItems = items.length;

  let isDragging = false;
  let startX = 0;
  let currentTranslate = 0;
  let prevTranslate = 0;

  items.forEach(item => {
    item.ondragstart = () => false;
  });

  function getTrackGap() {
    const trackStyle = window.getComputedStyle(track);
    return parseFloat(trackStyle.gap) || 0;
  }

  function getMaxScroll() {
    const gap = getTrackGap();
    const totalTrackWidth = Array.from(items).reduce((sum, item) => sum + item.getBoundingClientRect().width, 0) + (gap * (totalItems - 1));
    const viewportWidth = viewport.clientWidth;
    return Math.max(0, totalTrackWidth - viewportWidth);
  }

  function getOffsetForIndex(index) {
    const gap = getTrackGap();
    let offset = 0;
    for (let i = 0; i < index; i++) {
      offset += items[i].getBoundingClientRect().width + gap;
    }
    return Math.min(offset, getMaxScroll());
  }

  function updateSlider() {
    const isMobile = window.innerWidth < 768;

    if (isMobile) {
      const targetItem = items[currentIndex];
      if (targetItem) {
        viewport.scrollTo({
          left: targetItem.offsetLeft,
          behavior: 'smooth'
        });
      }
    } else {
      const targetOffset = getOffsetForIndex(currentIndex);
      currentTranslate = -targetOffset;
      prevTranslate = currentTranslate;
      track.style.transform = `translateX(${currentTranslate}px)`;
    }

    updateButtons();
  }

  function updateButtons() {
    prevBtn.disabled = currentIndex === 0;

    const isMobile = window.innerWidth < 768;
    if (isMobile) {
      nextBtn.disabled = viewport.scrollLeft + viewport.clientWidth >= viewport.scrollWidth - 10;
    } else {
      const maxScroll = getMaxScroll();
      const currentOffset = Math.abs(currentTranslate);
      nextBtn.disabled = currentOffset >= maxScroll - 5;
    }
  }

  viewport.addEventListener('mousedown', (e) => {
    if (window.innerWidth < 768) return; 
    if (e.button !== 0) return;

    isDragging = true;
    startX = e.clientX;
    prevTranslate = currentTranslate;

    viewport.classList.add('is-dragging');
    track.classList.add('is-dragging');
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDragging || window.innerWidth < 768) return;

    if (e.buttons !== 1) {
      stopDragging();
      return;
    }

    const currentX = e.clientX;
    const diffX = currentX - startX;

    let targetTranslate = prevTranslate + diffX;
    const maxScroll = getMaxScroll();

    if (targetTranslate > 0) {
      targetTranslate = targetTranslate * 0.2;
    } else if (targetTranslate < -maxScroll) {
      targetTranslate = -maxScroll + (targetTranslate + maxScroll) * 0.2;
    }

    currentTranslate = targetTranslate;
    track.style.transform = `translateX(${currentTranslate}px)`;
  });

  function stopDragging() {
    if (!isDragging) return;

    isDragging = false;
    viewport.classList.remove('is-dragging');
    track.classList.remove('is-dragging');

    const movedBy = currentTranslate - prevTranslate;

    if (movedBy < -40 && currentIndex < totalItems - 1) {
      currentIndex++;
    } else if (movedBy > 40 && currentIndex > 0) {
      currentIndex--;
    }

    updateSlider();
  }

  window.addEventListener('mouseup', stopDragging);

  nextBtn.addEventListener('click', () => {
    if (currentIndex < totalItems - 1) {
      currentIndex++;
      updateSlider();
    }
  });

  prevBtn.addEventListener('click', () => {
    if (currentIndex > 0) {
      currentIndex--;
      updateSlider();
    }
  });

  viewport.addEventListener('scroll', () => {
    if (window.innerWidth >= 768) return;

    const scrollLeft = viewport.scrollLeft;
    let closestIndex = 0;
    let minDiff = Infinity;

    items.forEach((item, index) => {
      const diff = Math.abs(item.offsetLeft - scrollLeft);
      if (diff < minDiff) {
        minDiff = diff;
        closestIndex = index;
      }
    });

    currentIndex = closestIndex;
    updateButtons();
  }, { passive: true });

  window.addEventListener('resize', updateSlider);

  updateSlider();
});