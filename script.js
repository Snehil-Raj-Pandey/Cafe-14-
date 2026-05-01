/* ===================================================
   CAFE 14 — JavaScript Interactivity
   =================================================== */

document.addEventListener('DOMContentLoaded', () => {
    initNavbar();
    initScrollReveal();
    initMenuFilter();
    initCarousel();
    initCounters();
    initContactForm();
    initSmoothScroll();
    initActiveNavHighlight();
    initChatbaseWidget();
});

/* =========================================
   NAVBAR — sticky + mobile toggle
   ========================================= */
function initNavbar() {
    const navbar = document.getElementById('navbar');
    const toggle = document.getElementById('navToggle');
    const links = document.getElementById('navLinks');

    // Scroll effect
    window.addEventListener('scroll', () => {
        navbar.classList.toggle('scrolled', window.scrollY > 50);
    });

    // Mobile hamburger
    toggle.addEventListener('click', () => {
        toggle.classList.toggle('active');
        links.classList.toggle('open');
        document.body.style.overflow = links.classList.contains('open') ? 'hidden' : '';
    });

    // Close mobile menu on link click
    links.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            toggle.classList.remove('active');
            links.classList.remove('open');
            document.body.style.overflow = '';
        });
    });
}

/* =========================================
   SCROLL REVEAL — IntersectionObserver
   ========================================= */
function initScrollReveal() {
    const reveals = document.querySelectorAll('.reveal');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                // Stagger the animation slightly for grid children
                const delay = entry.target.closest('.menu-grid, .testimonials-grid')
                    ? index * 80
                    : 0;
                setTimeout(() => entry.target.classList.add('active'), delay);
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
    });

    reveals.forEach(el => observer.observe(el));
}

/* =========================================
   MENU FILTER
   ========================================= */
function initMenuFilter() {
    const buttons = document.querySelectorAll('.filter-btn');
    const cards = document.querySelectorAll('.menu-card');

    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active button
            buttons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.dataset.filter;

            cards.forEach(card => {
                const match = filter === 'all' || card.dataset.category === filter;

                if (match) {
                    card.classList.remove('hidden');
                    card.style.animation = 'fadeCardIn 0.4s ease forwards';
                } else {
                    card.classList.add('hidden');
                    card.style.animation = '';
                }
            });
        });
    });

    // Inject animation keyframes
    const style = document.createElement('style');
    style.textContent = `
        @keyframes fadeCardIn {
            from { opacity: 0; transform: translateY(16px) scale(0.97); }
            to   { opacity: 1; transform: translateY(0) scale(1); }
        }
    `;
    document.head.appendChild(style);
}

/* =========================================
   SPECIALS CAROUSEL
   ========================================= */
function initCarousel() {
    const track = document.getElementById('carouselTrack');
    const prevBtn = document.getElementById('carouselPrev');
    const nextBtn = document.getElementById('carouselNext');
    const dotsContainer = document.getElementById('carouselDots');
    const cards = track.querySelectorAll('.special-card');

    let currentIndex = 0;
    let cardsPerView = getCardsPerView();
    let totalSlides = Math.ceil(cards.length / cardsPerView);

    // Build dots
    function buildDots() {
        dotsContainer.innerHTML = '';
        totalSlides = Math.ceil(cards.length / cardsPerView);
        for (let i = 0; i < totalSlides; i++) {
            const dot = document.createElement('button');
            dot.classList.add('carousel-dot');
            if (i === currentIndex) dot.classList.add('active');
            dot.addEventListener('click', () => goToSlide(i));
            dotsContainer.appendChild(dot);
        }
    }

    function getCardsPerView() {
        if (window.innerWidth <= 768) return 1;
        if (window.innerWidth <= 1024) return 2;
        return 3;
    }

    function updateCarousel() {
        const cardWidth = cards[0].offsetWidth + 24; // gap
        const offset = currentIndex * cardsPerView * cardWidth;
        track.style.transform = `translateX(-${offset}px)`;

        // Update dots
        dotsContainer.querySelectorAll('.carousel-dot').forEach((dot, i) => {
            dot.classList.toggle('active', i === currentIndex);
        });
    }

    function goToSlide(index) {
        currentIndex = Math.max(0, Math.min(index, totalSlides - 1));
        updateCarousel();
    }

    prevBtn.addEventListener('click', () => goToSlide(currentIndex - 1));
    nextBtn.addEventListener('click', () => goToSlide(currentIndex + 1));

    // Auto-slide
    let autoSlide = setInterval(() => {
        currentIndex = (currentIndex + 1) % totalSlides;
        updateCarousel();
    }, 5000);

    // Pause on hover
    track.addEventListener('mouseenter', () => clearInterval(autoSlide));
    track.addEventListener('mouseleave', () => {
        autoSlide = setInterval(() => {
            currentIndex = (currentIndex + 1) % totalSlides;
            updateCarousel();
        }, 5000);
    });

    // Resize
    window.addEventListener('resize', () => {
        cardsPerView = getCardsPerView();
        totalSlides = Math.ceil(cards.length / cardsPerView);
        currentIndex = Math.min(currentIndex, totalSlides - 1);
        buildDots();
        updateCarousel();
    });

    buildDots();
    updateCarousel();
}

/* =========================================
   NUMBER COUNTERS — animated on scroll
   ========================================= */
function initCounters() {
    const counters = document.querySelectorAll('.stat-number');
    let animated = false;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !animated) {
                animated = true;
                counters.forEach(counter => {
                    const target = +counter.dataset.target;
                    const duration = 2000;
                    const start = performance.now();

                    function tick(now) {
                        const elapsed = now - start;
                        const progress = Math.min(elapsed / duration, 1);
                        // Ease out quad
                        const eased = 1 - (1 - progress) * (1 - progress);
                        counter.textContent = Math.floor(eased * target);
                        if (progress < 1) requestAnimationFrame(tick);
                        else counter.textContent = target;
                    }

                    requestAnimationFrame(tick);
                });
                observer.disconnect();
            }
        });
    }, { threshold: 0.5 });

    if (counters.length) {
        observer.observe(counters[0].closest('.hero-stats'));
    }
}

/* =========================================
   CONTACT FORM — basic validation + UX
   ========================================= */
function initContactForm() {
    const form = document.getElementById('contactForm');
    const submitBtn = document.getElementById('formSubmit');

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        // Simple validation check
        const name = document.getElementById('formName').value.trim();
        const email = document.getElementById('formEmail').value.trim();
        const message = document.getElementById('formMessage').value.trim();

        if (!name || !email || !message) return;

        // Show success
        submitBtn.textContent = '✓ Message Sent!';
        submitBtn.classList.add('btn-success');

        // Reset after delay
        setTimeout(() => {
            form.reset();
            submitBtn.textContent = 'Send Message';
            submitBtn.classList.remove('btn-success');
        }, 3000);
    });
}

/* =========================================
   SMOOTH SCROLL — for nav links
   ========================================= */
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (href === '#') return;

            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
}

/* =========================================
   ACTIVE NAV HIGHLIGHT — on scroll
   ========================================= */
function initActiveNavHighlight() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.id;
                navLinks.forEach(link => {
                    link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
                });
            }
        });
    }, {
        threshold: 0.3,
        rootMargin: '-80px 0px -50% 0px'
    });

    sections.forEach(section => observer.observe(section));
}

/* =========================================
   CHATBASE WIDGET — Toggle logic
   ========================================= */
function initChatbaseWidget() {
    const widget = document.getElementById('chatbaseWidget');
    const toggle = document.getElementById('chatToggle');

    if (!widget || !toggle) return;

    toggle.addEventListener('click', () => {
        widget.classList.toggle('open');
    });

    // Close when clicking outside
    document.addEventListener('mousedown', (e) => {
        if (!widget.contains(e.target) && widget.classList.contains('open')) {
            widget.classList.remove('open');
        }
    });
}
