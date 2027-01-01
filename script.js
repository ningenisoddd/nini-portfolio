// Load projects from Decap CMS
async function loadProjects() {
  const container = document.getElementById('dynamicProjects');
  
  if (!container) return;
  
  try {
    const response = await fetch('/content/projects.yml');

    if (!response.ok) {
      throw new Error('Projects file not found');
    }

    const yamlText = await response.text();
    const data = jsyaml.load(yamlText);
    const projects = data.projects || [];

    if (!projects.length) {
      container.innerHTML = `
        <div class="dynamic-empty">
          <h3>New things are cooking.</h3>
          <p>My creative projects will appear here soon.</p>
        </div>`;
      return;
    }

    container.innerHTML = `
      <div class="dynamic-grid">
        ${projects.map(project => {
          const image = project.image
            ? `<img class="dynamic-image" src="${project.image}" alt="${project.title}">`
            : '';

          const video = project.video_link
            ? `<iframe class="dynamic-video"
                src="${project.video_link}"
                title="${project.title}"
                loading="lazy"
                allowfullscreen></iframe>`
            : '';

          const content = `
            ${video || image}
            <div class="dynamic-details">
              <small>${project.category || 'CREATIVE PROJECT'}</small>
              <h3>${project.title}</h3>
              <p>${project.description || ''}</p>
              <span>EXPLORE PROJECT ↗</span>
            </div>`;

          return project.project_link
            ? `<a class="dynamic-card"
                href="${project.project_link}"
                target="_blank"
                rel="noopener">${content}</a>`
            : `<article class="dynamic-card">${content}</article>`;
        }).join('')}
      </div>`;

  } catch (error) {
    console.error('Portfolio loading error:', error);

    container.innerHTML = `
      <div class="dynamic-empty">
        Projects couldn't load. Please check the projects file.
      </div>`;
  }
}

loadProjects();

// Existing website interactions

const track = document.getElementById('track');

if (track) {
  const slides = [...document.querySelectorAll('.slide')];

  const names = [
    'Poster study — Make some noise',
    'Brand study — Good things grow',
    'Layout study — Play with type'
  ];

  function update() {
    const center = track.scrollLeft + track.clientWidth / 2;
    let best = 0;
    let dist = Infinity;

    slides.forEach((slide, i) => {
      const d = Math.abs(
        slide.offsetLeft + slide.offsetWidth / 2 - center
      );

      if (d < dist) {
        dist = d;
        best = i;
      }
    });

    document.getElementById('slideName').textContent = names[best];
    document.getElementById('slideNo').textContent =
      String(best + 1).padStart(2, '0') + ' / 03';
  }

  document.querySelector('.prev').onclick = () =>
    track.scrollBy({left: -slides[0].offsetWidth - 12, behavior: 'smooth'});

  document.querySelector('.next').onclick = () =>
    track.scrollBy({left: slides[0].offsetWidth + 12, behavior: 'smooth'});

  track.addEventListener('scroll', () => requestAnimationFrame(update));
  update();
}

// Navigation menu
const menu = document.querySelector('.menu');
const header = document.querySelector('header');

if (menu && header) {
  menu.addEventListener('click', () => {
    header.classList.toggle('navopen');
  });

  document.querySelectorAll('nav a').forEach(a => {
    a.addEventListener('click', () => {
      header.classList.remove('navopen');
    });
  });
}

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, {threshold: .12});

  document.querySelectorAll(
    '.sectionhead, .service, .aboutgrid, .links'
  ).forEach(element => {
    element.classList.add('reveal');
    observer.observe(element);
  });
}

if (matchMedia('(pointer:fine)').matches) {
  const glow = document.querySelector('.cursor-glow');

  if (glow) {
    window.addEventListener('pointermove', event => {
      glow.style.left = event.clientX + 'px';
      glow.style.top = event.clientY + 'px';
    }, {passive: true});
  }
}
// Load homepage collage images from CMS
fetch('/content/homepage.yml')
  .then(response => response.text())
  .then(yamlText => {
    const images = jsyaml.load(yamlText);

    const collageImages = {
      collageLagos: images.lagos_block,
      collageRemora: images.remora,
      collageGame: images.drinking_game
    };

    Object.entries(collageImages).forEach(([id, src]) => {
      const img = document.getElementById(id);

      if (img && src) {
        img.src = src;
      }
    });
  })
  .catch(error => console.error('Could not load collage images:', error));
// Graphic Design Lightbox

function initLightbox() {

  const lightbox = document.getElementById("designLightbox");
  const slides = document.querySelectorAll(".graphic-showcase .slide");

  if (!lightbox || slides.length === 0) return;

  const image = document.getElementById("lightboxImage");
  const caption = document.getElementById("lightboxCaption");

  const galleries = {
    lagos: [
      "assets/uploads/lagos-block-party-1.png",
      "assets/uploads/lagos-block-party-2.png",
      "assets/uploads/lagos-block-party-3.png",
      "assets/uploads/lagos-block-party-4.png",
      "assets/uploads/lagos-block-party-5.png"
    ],
    remora: [
      "assets/uploads/remora-brand-1.png",
      "assets/uploads/remora-brand-2.png",
      "assets/uploads/remora-brand-3.png"
    ],
    game: [
      "assets/uploads/drinking-game-1.png",
      "assets/uploads/drinking-game-2.png",
      "assets/uploads/drinking-game-3.png"
    ]
  };

  let currentGallery = [];
  let currentIndex = 0;

  function displayImage(index) {
    currentIndex = (index + currentGallery.length) % currentGallery.length;

    image.src = currentGallery[currentIndex];
    caption.textContent = `${currentIndex + 1} / ${currentGallery.length}`;

    lightbox.classList.add("active");
  }

  slides.forEach(slide => {
    slide.addEventListener("click", () => {
      currentGallery = galleries[slide.dataset.project];

      if (currentGallery) {
        displayImage(0);
      }
    });
  });

  document.getElementById("lightboxClose").addEventListener("click", () => {
    lightbox.classList.remove("active");
  });

  document.getElementById("lightboxPrev").addEventListener("click", () => {
    displayImage(currentIndex - 1);
  });

  document.getElementById("lightboxNext").addEventListener("click", () => {
    displayImage(currentIndex + 1);
  });

  lightbox.addEventListener("click", event => {
    if (event.target === lightbox) {
      lightbox.classList.remove("active");
    }
  });

  document.addEventListener("keydown", event => {
    if (!lightbox.classList.contains("active")) return;

    if (event.key === "Escape") lightbox.classList.remove("active");
    if (event.key === "ArrowRight") displayImage(currentIndex + 1);
    if (event.key === "ArrowLeft") displayImage(currentIndex - 1);
  });

}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initLightbox);
} else {
  initLightbox();
}
