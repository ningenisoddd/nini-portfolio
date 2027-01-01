// Load projects from Decap CMS
async function loadProjects() {
  const container = document.getElementById('dynamicProjects');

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

document.querySelector('.menu').addEventListener('click', () => {
  document.querySelector('header').classList.toggle('navopen');
});

document.querySelectorAll('nav a').forEach(a => {
  a.addEventListener('click', () =>
    document.querySelector('header').classList.remove('navopen'));
});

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

  window.addEventListener('pointermove', event => {
    glow.style.left = event.clientX + 'px';
    glow.style.top = event.clientY + 'px';
  }, {passive: true});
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

const designSlides = document.querySelectorAll(".graphic-showcase .slide");
const lightbox = document.getElementById("designLightbox");
const lightboxImage = document.getElementById("lightboxImage");
const lightboxCaption = document.getElementById("lightboxCaption");
const closeLightbox = document.getElementById("lightboxClose");
const prevLightbox = document.getElementById("lightboxPrev");
const nextLightbox = document.getElementById("lightboxNext");

let currentDesign = 0;

function showDesign(index) {
  currentDesign = (index + designSlides.length) % designSlides.length;

  const image = designSlides[currentDesign].querySelector("img");

  lightboxImage.src = image.src;
  lightboxCaption.textContent = image.alt;

  lightbox.classList.add("active");
}

designSlides.forEach((slide, index) => {
  slide.style.cursor = "pointer";

  slide.addEventListener("click", () => {
    showDesign(index);
  });
});

closeLightbox.addEventListener("click", () => {
  lightbox.classList.remove("active");
});

prevLightbox.addEventListener("click", () => {
  showDesign(currentDesign - 1);
});

nextLightbox.addEventListener("click", () => {
  showDesign(currentDesign + 1);
});

lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) {
    lightbox.classList.remove("active");
  }
});

document.addEventListener("keydown", (event) => {
  if (!lightbox.classList.contains("active")) return;

  if (event.key === "Escape") {
    lightbox.classList.remove("active");
  }

  if (event.key === "ArrowRight") {
    showDesign(currentDesign + 1);
  }

  if (event.key === "ArrowLeft") {
    showDesign(currentDesign - 1);
  }
});
