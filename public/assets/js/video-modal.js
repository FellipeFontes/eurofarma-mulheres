const videoGroups = {
  'adolescencia:#obesidade': [
    {
      title: 'Obesidade na adolescencia',
      source: 'assets/videos/1 - EURO 29 07 2029 Dra AleBedin ADOLESCENCIA.mp4'
    }
  ],
  'fase-adulta:#obesidade': [
    {
      title: 'Obesidade e diabetes',
      source: 'assets/videos/2 - EURO 29 07 2029 Dra AleBedin MULHER ADULTA.mp4'
    },
    {
      title: 'Obesidade e planejamento pre-gestacional',
      source: 'assets/videos/3 - EURO 29 07 2029 Dra AleBedin MULHER ADULTA.mp4'
    },
    {
      title: 'Pre-concepcao',
      source: 'assets/videos/5 - EURO 29 07 2029 Dra AleBedin PRE CONCEPCAO.mp4'
    }
  ],
  'fase-adulta:#minerais': [
    {
      title: 'Feminis',
      source: 'assets/videos/8 - EURO 29 07 2029 Dra AleBedin FEMINIS.mp4'
    }
  ],
  'fase-adulta:#saude-mental': [
    {
      title: 'Saude mental na mulher adulta',
      source: 'assets/videos/10 - EURO 29 07 2029 Dra Carmita Abdo AFETUS e BUP Mulher Adulta.mp4'
    }
  ],
  'gestacao:#minerais': [
    {
      title: 'Feminis',
      source: 'assets/videos/8 - EURO 29 07 2029 Dra AleBedin FEMINIS.mp4'
    },
    {
      title: 'Feminis Fibragest',
      source: 'assets/videos/9 - EURO 29 07 2029 Dra AleBedin FEMINIS FIBRAGEST.mp4'
    }
  ],
  'climaterio:#menopausa': [
    {
      title: 'Ganho de peso e diabetes na perimenopausa',
      source: 'assets/videos/6 - EURO 29 07 2029 Dra AleBedin CLIMATERIO E MENOPAUSA.mp4'
    },
    {
      title: 'Ganho de peso e diabetes na menopausa',
      source: 'assets/videos/7 - EURO 29 07 2029 Dra AleBedin MENOPAUSA.mp4'
    }
  ],
  'climaterio:#saude-mental': [
    {
      title: 'Saude mental no climaterio',
      source: 'assets/videos/11 - EURO 29 07 2029 Dra Carmita Abdo AFETUS e BUP Menopausa.mp4'
    }
  ]
};

let activeVideoTrigger = null;

function createVideoModal() {
  const modal = document.createElement('dialog');
  modal.className = 'video-modal';
  modal.setAttribute('aria-labelledby', 'video-modal-title');
  modal.innerHTML = `
    <div class="video-modal__surface">
      <header class="video-modal__header">
        <div>
          <span class="video-modal__eyebrow">CONTEUDO EM VIDEO</span>
          <h1 id="video-modal-title">Video</h1>
        </div>
        <button class="video-modal__close" type="button" aria-label="Fechar video">&times;</button>
      </header>
      <div class="video-modal__content"></div>
    </div>
  `;
  document.body.append(modal);

  modal.querySelector('.video-modal__close').addEventListener('click', () => modal.close());
  modal.addEventListener('click', (event) => {
    if (event.target === modal) {
      modal.close();
    }
  });
  modal.addEventListener('cancel', (event) => {
    event.preventDefault();
    modal.close();
  });
  modal.addEventListener('close', () => {
    modal.querySelector('.video-modal__content').replaceChildren();
    activeVideoTrigger?.focus();
    activeVideoTrigger = null;
  });

  return modal;
}

function showVideo(modal, videoItem) {
  const title = modal.querySelector('#video-modal-title');
  const content = modal.querySelector('.video-modal__content');
  const video = document.createElement('video');

  title.textContent = videoItem.title;
  video.className = 'video-modal__player';
  video.src = videoItem.source;
  video.controls = true;
  video.playsInline = true;
  video.preload = 'metadata';
  video.setAttribute('aria-label', videoItem.title);
  content.replaceChildren(video);
  video.play().catch(() => {});
}

function showVideoChoices(modal, videos) {
  const title = modal.querySelector('#video-modal-title');
  const content = modal.querySelector('.video-modal__content');
  const choices = document.createElement('div');

  title.textContent = 'Escolha um video';
  choices.className = 'video-modal__choices';
  videos.forEach((videoItem) => {
    const choice = document.createElement('button');
    choice.className = 'video-modal__choice';
    choice.type = 'button';
    choice.setAttribute('aria-label', `Assistir: ${videoItem.title}`);

    const preview = document.createElement('video');
    preview.className = 'video-modal__thumbnail';
    preview.src = videoItem.source;
    preview.muted = true;
    preview.playsInline = true;
    preview.preload = 'metadata';
    preview.setAttribute('aria-hidden', 'true');
    preview.setAttribute('tabindex', '-1');

    const playIcon = document.createElement('span');
    playIcon.className = 'video-modal__play-icon';
    playIcon.setAttribute('aria-hidden', 'true');

    const label = document.createElement('span');
    label.className = 'video-modal__choice-title';
    label.textContent = videoItem.title;

    choice.append(preview, playIcon, label);
    choice.addEventListener('click', () => showVideo(modal, videoItem));
    choices.append(choice);
  });
  content.replaceChildren(choices);
  choices.querySelector('button').focus();
}

function setupVideoModal() {
  const modal = createVideoModal();

  document.querySelectorAll('.topic-card__button').forEach((trigger) => {
    const phase = trigger.closest('.phase-view')?.dataset.phase;
    const videos = videoGroups[`${phase}:${trigger.getAttribute('href')}`];
    if (!videos) {
      return;
    }

    trigger.addEventListener('click', (event) => {
      event.preventDefault();
      activeVideoTrigger = trigger;
      modal.showModal();
      if (videos.length === 1) {
        showVideo(modal, videos[0]);
      } else {
        showVideoChoices(modal, videos);
      }
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  if (document.querySelector('.game-canvas--single')) {
    setupVideoModal();
  }
});