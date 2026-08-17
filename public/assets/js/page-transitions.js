const transitionDuration = 1050;
const phaseColors = ['#a34c78', '#566044', '#5d506d', '#3c5063'];
const gustProfiles = [
  [6, 24, 0, 1040, -4],
  [17, 15, 95, 830, 2],
  [28, 32, 35, 1120, -2],
  [42, 19, 155, 900, 4],
  [55, 27, 70, 1080, -3],
  [68, 14, 210, 790, 3],
  [79, 31, 120, 1150, -1],
  [91, 18, 245, 860, 2]
];

function supportsMotion() {
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function createWindOverlay(direction, accentColor) {
  const overlay = document.createElement('div');
  overlay.className = `wind-transition wind-transition--${direction}`;
  overlay.setAttribute('aria-hidden', 'true');
  overlay.style.setProperty('--wind-accent', accentColor);

  gustProfiles.forEach(([top, thickness, delay, duration, tilt], index) => {
    const gust = document.createElement('span');
    gust.style.setProperty('--gust-index', index);
    gust.style.setProperty('--gust-top', `${top}%`);
    gust.style.setProperty('--gust-height', `${thickness}px`);
    gust.style.setProperty('--gust-delay', `${delay}ms`);
    gust.style.setProperty('--gust-duration', `${duration}ms`);
    gust.style.setProperty('--gust-tilt', `${tilt}deg`);
    overlay.append(gust);
  });

  document.body.append(overlay);
  window.setTimeout(() => overlay.remove(), transitionDuration + 250);
}

function hexToRgb(hex) {
  return [1, 3, 5].map((offset) => Number.parseInt(hex.slice(offset, offset + 2), 16));
}

function interpolateColor(from, to, progress) {
  const fromRgb = hexToRgb(from);
  const toRgb = hexToRgb(to);
  const channels = fromRgb.map((channel, index) => Math.round(channel + (toRgb[index] - channel) * progress));
  return `rgb(${channels.join(' ')})`;
}

function setupPhaseTracker(navigation, onPhaseSelect) {
  const links = [...navigation.querySelectorAll('.phase-navigation__item[data-phase]')];
  const tracker = document.createElement('button');
  tracker.className = 'phase-navigation__tracker';
  tracker.type = 'button';
  tracker.setAttribute('aria-label', 'Arraste para escolher uma fase');
  navigation.append(tracker);

  links.forEach((link) => {
    const icon = link.querySelector('.phase-navigation__icon');
    const iconImage = icon.querySelector('img');
    const backdrop = document.createElement('span');
    const highlightImage = iconImage.cloneNode();

    backdrop.className = 'phase-navigation__icon-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');
    navigation.append(backdrop);
    highlightImage.className = 'phase-navigation__icon-highlight';
    highlightImage.alt = '';
    highlightImage.setAttribute('aria-hidden', 'true');
    icon.append(highlightImage);
  });

  let targetCenters = [];
  let targetCenterY = 0;
  let currentIndex = links.findIndex((link) => link.classList.contains('phase-navigation__item--active'));
  let dragging = false;

  function measureTargets() {
    const navigationBounds = navigation.getBoundingClientRect();
    targetCenters = links.map((link, index) => {
      const iconBounds = link.querySelector('.phase-navigation__icon').getBoundingClientRect();
      const backdrop = navigation.querySelectorAll('.phase-navigation__icon-backdrop')[index];
      if (index === 0) {
        targetCenterY = iconBounds.top - navigationBounds.top + iconBounds.height / 2;
      }
      backdrop.style.left = `${iconBounds.left - navigationBounds.left}px`;
      backdrop.style.top = `${iconBounds.top - navigationBounds.top}px`;
      backdrop.style.width = `${iconBounds.width}px`;
      backdrop.style.height = `${iconBounds.height}px`;
      return iconBounds.left - navigationBounds.left + iconBounds.width / 2;
    });
  }

  function updateTracker(position) {
    const start = targetCenters[0];
    const end = targetCenters.at(-1);
    const clampedPosition = Math.min(Math.max(position, start), end);
    const segment = targetCenters.findIndex((center) => center >= clampedPosition);
    const upperIndex = segment === -1 ? targetCenters.length - 1 : segment;
    const lowerIndex = Math.max(0, upperIndex - 1);
    const span = targetCenters[upperIndex] - targetCenters[lowerIndex] || 1;
    const progress = (clampedPosition - targetCenters[lowerIndex]) / span;
    const nearestIndex = targetCenters.reduce((closest, center, index) => (
      Math.abs(center - clampedPosition) < Math.abs(targetCenters[closest] - clampedPosition) ? index : closest
    ), 0);

    tracker.style.left = `${clampedPosition}px`;
    tracker.style.top = `${targetCenterY}px`;
    const lowerColor = phaseColors[lowerIndex] || phaseColors[0];
    const upperColor = phaseColors[upperIndex] || phaseColors.at(-1);
    tracker.style.setProperty('--tracker-color', interpolateColor(lowerColor, upperColor, progress));
    links.forEach((link, index) => {
      const icon = link.querySelector('.phase-navigation__icon');
      const iconBounds = icon.getBoundingClientRect();
      const iconLeft = iconBounds.left - navigation.getBoundingClientRect().left;
      icon.style.setProperty('--tracker-x', `${clampedPosition - iconLeft}px`);
      icon.style.setProperty('--tracker-y', `${targetCenterY - (iconBounds.top - navigation.getBoundingClientRect().top)}px`);
      icon.style.setProperty('--tracker-radius', `${iconBounds.width / 2}px`);
      link.classList.toggle('is-highlighted', index === nearestIndex);
    });
    currentIndex = nearestIndex;
  }

  function selectIndex(index) {
    updateTracker(targetCenters[index]);
    onPhaseSelect(links[index].dataset.phase);
  }

  function updateFromPointer(event) {
    updateTracker(event.clientX - navigation.getBoundingClientRect().left);
  }

  function setActivePhase(phase) {
    const index = links.findIndex((link) => link.dataset.phase === phase);
    if (index < 0) {
      return;
    }
    links.forEach((link, linkIndex) => link.classList.toggle('phase-navigation__item--active', linkIndex === index));
    updateTracker(targetCenters[index]);
  }

  tracker.addEventListener('pointerdown', (event) => {
    dragging = true;
    navigation.classList.add('is-dragging');
    tracker.setPointerCapture(event.pointerId);
    updateFromPointer(event);
  });

  tracker.addEventListener('pointermove', (event) => {
    if (dragging) {
      updateFromPointer(event);
    }
  });

  tracker.addEventListener('pointerup', (event) => {
    if (!dragging) {
      return;
    }
    dragging = false;
    navigation.classList.remove('is-dragging');
    tracker.releasePointerCapture(event.pointerId);
    selectIndex(currentIndex);
  });

  tracker.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) {
      return;
    }
    event.preventDefault();
    selectIndex(Math.min(Math.max(currentIndex + (event.key === 'ArrowLeft' ? -1 : 1), 0), links.length - 1));
  });

  window.addEventListener('resize', () => {
    measureTargets();
    setActivePhase(links[currentIndex].dataset.phase);
  });
  requestAnimationFrame(() => {
    measureTargets();
    setActivePhase(links[currentIndex].dataset.phase);
  });

  return { links, setActivePhase };
}

function setupSinglePageExperience() {
  const canvas = document.querySelector('.game-canvas--single');
  const navigation = document.querySelector('.phase-navigation');
  const panels = [...document.querySelectorAll('.phase-view')];
  const phaseCanvasClasses = ['game-canvas--adult', 'game-canvas--gestation', 'game-canvas--climacteric'];
  let activePhase = panels.find((panel) => panel.classList.contains('is-active')).dataset.phase;
  let isTransitioning = false;
  let tracker;

  function collapseCards(panel = document) {
    panel.querySelectorAll('.topics.has-expanded').forEach((topics) => topics.classList.remove('has-expanded'));
    panel.querySelectorAll('.topic-card.is-expanded').forEach((card) => {
      card.classList.remove('is-expanded');
      card.setAttribute('aria-expanded', 'false');
    });
  }

  function setupExpandableCards() {
    panels.forEach((panel) => {
      panel.querySelectorAll('.topic-card').forEach((card) => {
        const title = card.querySelector('h2')?.innerText.trim().replace(/\s+/g, ' ') || 'conteúdo';
        const closeButton = document.createElement('button');
        closeButton.className = 'topic-card__close';
        closeButton.type = 'button';
        closeButton.setAttribute('aria-label', `Fechar ${title}`);
        closeButton.textContent = '×';
        card.classList.add('topic-card--interactive');
        card.tabIndex = 0;
        card.setAttribute('aria-expanded', 'false');
        card.append(closeButton);

        function toggleCard(forceExpanded) {
          const topics = card.closest('.topics');
          const shouldExpand = forceExpanded ?? !card.classList.contains('is-expanded');
          collapseCards(panel);
          if (shouldExpand) {
            topics.classList.add('has-expanded');
            card.classList.add('is-expanded');
            card.setAttribute('aria-expanded', 'true');
          }
        }

        card.addEventListener('click', (event) => {
          if (event.target.closest('.topic-card__button')) {
            return;
          }
          toggleCard(event.target !== closeButton && !card.classList.contains('is-expanded'));
        });

        card.addEventListener('keydown', (event) => {
          if (event.key === 'Escape') {
            collapseCards(panel);
            card.focus();
            return;
          }
          if (!['Enter', ' '].includes(event.key) || event.target.closest('.topic-card__button, .topic-card__close')) {
            return;
          }
          event.preventDefault();
          toggleCard();
        });
      });
    });

    canvas.addEventListener('click', (event) => {
      if (!event.target.closest('.topic-card')) {
        collapseCards();
      }
    });
  }

  const requestedPhase = window.location.hash.slice(1);
  const initialPanel = panels.find((panel) => panel.dataset.phase === requestedPhase);
  if (initialPanel) {
    panels.forEach((panel) => {
      const isRequested = panel === initialPanel;
      panel.hidden = !isRequested;
      panel.classList.toggle('is-active', isRequested);
    });
    navigation.querySelectorAll('.phase-navigation__item[data-phase]').forEach((link) => {
      link.classList.toggle('phase-navigation__item--active', link.dataset.phase === requestedPhase);
    });
    activePhase = requestedPhase;
  }

  function setCanvasPhaseClass(phase) {
    canvas.classList.remove(...phaseCanvasClasses);
    if (phase !== 'adolescencia') {
      canvas.classList.add(`game-canvas--${phase === 'fase-adulta' ? 'adult' : phase === 'gestacao' ? 'gestation' : 'climacteric'}`);
    }
  }

  setCanvasPhaseClass(activePhase);

  function switchPhase(phase, updateHistory = true) {
    const nextPanel = panels.find((panel) => panel.dataset.phase === phase);
    const currentPanel = panels.find((panel) => panel.dataset.phase === activePhase);
    if (!nextPanel || phase === activePhase || isTransitioning) {
      return;
    }

    const currentIndex = tracker.links.findIndex((link) => link.dataset.phase === activePhase);
    const nextIndex = tracker.links.findIndex((link) => link.dataset.phase === phase);
    const direction = nextIndex < currentIndex ? 'backward' : 'forward';
    isTransitioning = true;
    collapseCards(currentPanel);
    tracker.setActivePhase(phase);
    setCanvasPhaseClass(phase);
    createWindOverlay(direction, phaseColors[nextIndex]);

    if (updateHistory) {
      history.pushState({ phase }, '', `#${phase}`);
    }

    if (!supportsMotion()) {
      currentPanel.hidden = true;
      currentPanel.classList.remove('is-active');
      nextPanel.hidden = false;
      nextPanel.classList.add('is-active');
      activePhase = phase;
      isTransitioning = false;
      return;
    }

    canvas.classList.add('is-switching', `is-switching--${direction}`);
    currentPanel.classList.add('phase-view--leaving');
    window.setTimeout(() => {
      currentPanel.hidden = true;
      currentPanel.classList.remove('is-active', 'phase-view--leaving');
      nextPanel.hidden = false;
      nextPanel.classList.add('is-active', 'phase-view--entering');
      activePhase = phase;
      window.requestAnimationFrame(() => nextPanel.classList.add('phase-view--active'));
    }, 380);

    window.setTimeout(() => {
      nextPanel.classList.remove('phase-view--entering', 'phase-view--active');
      canvas.classList.remove('is-switching', `is-switching--${direction}`);
      isTransitioning = false;
    }, transitionDuration);
  }

  setupExpandableCards();
  tracker = setupPhaseTracker(navigation, switchPhase);
  navigation.addEventListener('click', (event) => {
    const link = event.target.closest('.phase-navigation__item[data-phase]');
    if (!link) {
      return;
    }
    event.preventDefault();
    switchPhase(link.dataset.phase);
  });

  window.addEventListener('popstate', () => {
    const phase = window.location.hash.slice(1);
    switchPhase(phase, false);
  });

  window.addEventListener('hashchange', () => {
    const phase = window.location.hash.slice(1);
    switchPhase(phase, false);
  });

}

document.addEventListener('DOMContentLoaded', () => {
  if (document.querySelector('.game-canvas--single')) {
    setupSinglePageExperience();
  }
});
