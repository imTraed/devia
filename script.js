/**
 * devIA Digital Agency - Interactive Scripting Engine
 * -------------------------------------------------------------
 * 1. Performance Loader & Fade-out
 * 2. Multi-Directional Sliding Panel Controller
 * 3. Interactive Neural Net Canvas Particles (Orange Theme)
 * 4. Responsive Accordion for Team Biographies
 * 5. Direct WhatsApp contact (native link in HTML)
 */

document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================
       1. PERFORMANCE LOADER & CINEMATIC SPLASH TRANSITION
       ========================================== */
    // Loading/Splash screen removed per user request. Immediate transition.
    document.body.classList.add('splash-complete');

    /* ==========================================
       2. MULTI-DIRECTIONAL PANEL CONTROLLER
       ========================================== */
    const navLinks = document.querySelectorAll('.nav-link');
    const panels = document.querySelectorAll('.panel');
    const closeButtons = document.querySelectorAll('.close-btn');
    const logoContainer = document.querySelector('.logo-container');
    const hubNav = document.querySelector('.hub-nav');

    // Refactored Open Panel Action to support high-fidelity delayed transitions on mobile
    const mobileHero = document.querySelector('.mobile-hero');

    const openPanel = (targetPanel) => {
        pausePortfolioVideos();
        document.querySelectorAll('.spec-shot video').forEach(video => video.pause());
        panels.forEach(p => p.classList.remove('active'));
        targetPanel.classList.add('active');
        targetPanel.scrollTop = 0;

        // Each panel has its own URL, so the browser Back button closes it
        if (location.hash !== `#${targetPanel.id}`) {
            history.pushState({ panel: targetPanel.id }, '', `#${targetPanel.id}`);
        }

        document.body.classList.add('panel-open'); // Pauses the background animations

        // Posters are only requested once the portfolio is actually opened
        // (on mobile, page by page: see markPortfolioPage)
        if (targetPanel.id === 'portfolio' && window.innerWidth > 768) {
            portfolioVideos.forEach(showPoster);
        }

        if (targetPanel.id === 'specialties') {
            document.querySelectorAll('.spec-shot video').forEach(showPoster);
            setTimeout(playSpecialty, 550); // Once the panel is in place
        }

        if (logoContainer) logoContainer.style.opacity = '0.05';
        if (hubNav) hubNav.style.opacity = '0.05';

        // Hide mobile hero so the panel is fully visible on mobile
        if (mobileHero && window.innerWidth <= 768) {
            mobileHero.classList.add('hidden');
        }

        // Portfolio mobile: auto-play visible videos when portfolio panel opens
        if (targetPanel.id === 'portfolio' && window.innerWidth <= 768) {
            if (!document.hidden) initMobilePortfolio();
        } else if (targetPanel.id === 'portfolio') {
            // Desktop: buffer the videos once the panel is in place, so hovering plays at once
            setTimeout(warmUpVideos, 550);
        }
    };

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const panelId = link.getAttribute('data-panel');
            const targetPanel = document.getElementById(panelId);

            if (targetPanel) {
                const isMobile = window.innerWidth <= 768;
                
                if (isMobile) {
                    // Tap State: Light up card in brand orange instantly
                    link.classList.add('focused');
                    
                    // Open the panel with a snappy 120ms delay so the user feels the responsive physical tap
                    setTimeout(() => {
                        openPanel(targetPanel);
                        // Clean up focused state after transition completes
                        setTimeout(() => {
                            link.classList.remove('focused');
                        }, 600);
                    }, 120);
                } else {
                    openPanel(targetPanel);
                }
            }
        });
    });

    // Close Panel Action
    const closeAllPanels = () => {
        panels.forEach(p => p.classList.remove('active'));
        document.body.classList.remove('panel-open');
        if (logoContainer) logoContainer.style.opacity = '1';
        if (hubNav) hubNav.style.opacity = '1';

        // Restore mobile hero visibility
        if (mobileHero && window.innerWidth <= 768) {
            mobileHero.classList.remove('hidden');
        }

        // Pause all portfolio videos
        document.querySelectorAll('#portfolio .project-video, .spec-shot video').forEach(v => {
            v.pause();
            v.currentTime = 0;
        });
    };

    // Close through the history so the URL and the Back button stay in sync
    const requestClose = () => {
        if (!document.querySelector('.panel.active')) return;
        if (history.state && history.state.panel) {
            history.back(); // popstate closes the panel
        } else {
            // Opened from a direct link: stay on the site
            history.replaceState(null, '', location.pathname + location.search);
            closeAllPanels();
        }
    };

    const syncPanelWithUrl = () => {
        const target = Array.from(panels).find(p => `#${p.id}` === location.hash);
        if (!target) closeAllPanels();
        else if (!target.classList.contains('active')) openPanel(target);
    };

    history.scrollRestoration = 'manual';
    window.addEventListener('popstate', syncPanelWithUrl);

    closeButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            btn.classList.add('animate-close');
            setTimeout(() => {
                requestClose();
                btn.classList.remove('animate-close');
            }, 60); // Just enough for the button to react; it keeps spinning while the panel leaves
        });
    });

    // Close panels when pressing ESC key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            requestClose();
            closeBottomSheet();
        }
    });


    /* ==========================================
       2B. MOBILE BOTTOM SHEET & HERO NAVIGATION
       ========================================== */
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileOverlay = document.getElementById('mobile-overlay');
    const mobileBottomSheet = document.getElementById('mobile-bottom-sheet');
    const mobileSheetLinks = document.querySelectorAll('.mobile-sheet-link');
    const mobileHeaderLinks = document.querySelectorAll('.mobile-header-link');

    const openBottomSheet = () => {
        if (mobileBottomSheet) mobileBottomSheet.classList.add('active');
        if (mobileOverlay) mobileOverlay.classList.add('active');
    };

    const closeBottomSheet = () => {
        if (mobileBottomSheet) mobileBottomSheet.classList.remove('active');
        if (mobileOverlay) mobileOverlay.classList.remove('active');
    };

    // Toggle bottom sheet on MENÚ button tap
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (mobileBottomSheet && mobileBottomSheet.classList.contains('active')) {
                closeBottomSheet();
            } else {
                openBottomSheet();
            }
        });
    }

    // Close bottom sheet when tapping overlay
    if (mobileOverlay) {
        mobileOverlay.addEventListener('click', () => {
            closeBottomSheet();
        });
    }

    // Bottom sheet link → close sheet → open panel
    mobileSheetLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const panelId = link.getAttribute('data-panel');
            const targetPanel = document.getElementById(panelId);

            closeBottomSheet();

            if (targetPanel) {
                setTimeout(() => {
                    openPanel(targetPanel);
                }, 60); // The panel slides in while the sheet leaves
            }
        });
    });

    // Mobile header direct links (PORTAFOLIO / CONTACTO)
    mobileHeaderLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const panelId = link.getAttribute('data-panel');
            const targetPanel = document.getElementById(panelId);

            if (targetPanel) {
                openPanel(targetPanel);
            }
        });
    });


    /* ==========================================
       3. DYNAMIC MOUSE TRACKING GLOWING BLOB (Orange/Amber Theme)
       ========================================== */
    const blob = document.getElementById('cursor-blob');
    if (blob) {
        let pendingFrame = 0;
        let movement;
        let clientX = 0;
        let clientY = 0;
        window.addEventListener('pointermove', (e) => {
            if (e.pointerType === 'touch') return;
            clientX = e.clientX;
            clientY = e.clientY;
            if (pendingFrame) return;
            pendingFrame = requestAnimationFrame(() => {
                pendingFrame = 0;
                // Animate `translate` (compositor only) instead of left/top (layout + paint)
                const from = { translate: getComputedStyle(blob).translate };
                const dx = clientX - window.innerWidth / 2;
                const dy = clientY - window.innerHeight / 2;
                if (movement) movement.cancel();
                movement = blob.animate([from, {
                    translate: `calc(-50% + ${dx}px) calc(-50% + ${dy}px)`
                }], { duration: 3000, fill: 'forwards' });
            });
        }, { passive: true });
    }


    /* ==========================================
       4. TECHNICAL LEADERSHIP INTERACTION (Spotlight)
       ========================================== */
    // Note: Accordion interactions are retired as team cards were unified into a single spotlight profile.


    // Phones: slides that follow the finger. Each slide is a group of elements that
    // move together; --off tells every one how far it is from the visible place
    function makeCarousel(panel, slides, onChange, onSettle, onTouch) {
        const count = slides.length;
        const wrap = distance => {
            const d = ((distance % count) + count) % count;
            return d > count / 2 ? d - count : d;
        };
        const slideWidth = () => window.innerWidth * 0.96; // 88% card + 8% gap
        const place = (index, off) => slides[index].forEach(el => el.style.setProperty('--off', off));
        let current = 0;
        let position = 0; // Same as current, except while something moves
        let timer = null;
        let drag = null;
        let draggedAt = 0;

        const show = pos => slides.forEach((slide, i) => place(i, wrap(i - pos)));

        // Glides from wherever it is now; target may go past the ends, it wraps around
        const glide = target => {
            clearTimeout(timer);
            panel.classList.add('moving');
            panel.classList.remove('gliding');
            slides.forEach((slide, i) => place(i, wrap(i - target) + target - position));
            void panel.offsetWidth; // Applies the starting point before gliding
            panel.classList.add('gliding');
            slides.forEach((slide, i) => place(i, wrap(i - target)));
            const index = ((target % count) + count) % count;
            const changed = index !== current;
            current = position = index;
            if (changed) onChange(index);
            timer = setTimeout(() => {
                panel.classList.remove('moving', 'gliding');
                onSettle(index); // Videos start once it is still, so they do not slow the movement
            }, 440);
        };

        panel.addEventListener('touchstart', e => {
            if (window.innerWidth > 768 || e.touches.length !== 1) { drag = null; return; }
            if (panel.classList.contains('gliding')) {
                // Caught in the middle: carry on from there
                clearTimeout(timer);
                const now = new DOMMatrix(getComputedStyle(slides[current][0]).transform).m41 / slideWidth();
                position = current - now;
                panel.classList.remove('gliding');
                show(position);
            }
            drag = { x: e.touches[0].clientX, y: e.touches[0].clientY, from: position, axis: null, delta: 0, time: e.timeStamp, speed: 0 };
        }, { passive: true });

        panel.addEventListener('touchmove', e => {
            if (!drag) return;
            const x = e.touches[0].clientX - drag.x;
            const y = e.touches[0].clientY - drag.y;
            if (!drag.axis) {
                if (Math.max(Math.abs(x), Math.abs(y)) < 8) return;
                drag.axis = Math.abs(x) >= Math.abs(y) ? 'x' : 'y';
                // Where there is something to scroll, leave the vertical gesture alone
                const detail = e.target.closest('.mobile-detail-panel');
                if (drag.axis === 'y' && [panel, detail].some(box => box && box.scrollHeight > box.clientHeight + 2)) { drag = null; return; }
                panel.classList.add('moving');
                onTouch();
            }
            const delta = drag.axis === 'x' ? x : y;
            const elapsed = e.timeStamp - drag.time;
            if (elapsed > 0) drag.speed = (delta - drag.delta) / elapsed;
            drag.time = e.timeStamp;
            drag.delta = delta;
            position = drag.from - Math.max(-1, Math.min(1, delta / slideWidth()));
            show(position);
        }, { passive: true });

        const release = () => {
            if (!drag) return;
            const { axis, delta, speed } = drag;
            drag = null;
            if (!axis) {
                if (position !== current) glide(Math.round(position));
                return;
            }
            draggedAt = Date.now();
            const far = Math.abs(delta) > slideWidth() * 0.16;
            const quick = Math.abs(speed) > 0.3 && speed * delta > 0 && Math.abs(delta) > 24;
            glide(current + (far || quick ? (delta < 0 ? 1 : -1) : 0));
        };
        panel.addEventListener('touchend', release);
        panel.addEventListener('touchcancel', release);
        // The end of a swipe is not a tap
        panel.addEventListener('click', e => {
            if (Date.now() - draggedAt > 300) return;
            e.preventDefault();
            e.stopPropagation();
        }, true);

        show(0);
        return {
            glide: index => { if (index !== current) glide(index); },
            next: () => glide(current + 1),
            jump: index => {
                clearTimeout(timer);
                panel.classList.remove('moving', 'gliding');
                current = position = index;
                show(index);
            }
        };
    }

    /* ==========================================
       7. SPECIALTIES LIST (desktop: one row is always open)
       ========================================== */
    const specialtyRows = Array.from(document.querySelectorAll('#specialties .bento-card'));
    const specialtyShots = Array.from(document.querySelectorAll('.spec-shot'));

    // Each specialty shows the video of a real project
    function playSpecialty() {
        specialtyShots.forEach(shot => {
            const video = shot.querySelector('video');
            if (shot.classList.contains('show')) playPortfolioVideo(video);
            else video.pause();
        });
    }

    const specialtyPanel = document.getElementById('specialties');
    const specialtyTabs = document.querySelector('.spec-tabs');
    const specialtyButtons = Array.from(specialtyTabs.querySelectorAll('button'));

    function markSpecialty(index) {
        specialtyRows.forEach((row, i) => row.classList.toggle('open', i === index));
        specialtyShots.forEach((shot, i) => shot.classList.toggle('show', i === index));
        specialtyButtons.forEach((button, i) => {
            if (i === index) button.setAttribute('aria-current', 'true');
            else button.removeAttribute('aria-current');
        });
    }

    const specialtySlides = makeCarousel(
        specialtyPanel,
        specialtyRows.map((row, i) => [specialtyShots[i], row]),
        markSpecialty,
        playSpecialty,
        () => specialtyTabs.classList.remove('auto')
    );

    function showSpecialty(index) {
        if (window.innerWidth <= 768) {
            specialtySlides.glide(index);
        } else if (!specialtyRows[index].classList.contains('open')) {
            specialtySlides.jump(index);
            markSpecialty(index);
            playSpecialty();
        }
    }

    specialtyRows.forEach((row, index) => {
        const open = () => showSpecialty(index);
        ['focus', 'click'].forEach(type => row.addEventListener(type, open));
        // Only the mouse opens on hover: a finger may just be starting a swipe
        row.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') open(); });
    });

    // Phones: it advances when the bar is full, until the visitor takes over
    specialtyTabs.addEventListener('animationend', () => specialtySlides.next());
    specialtyButtons.forEach((button, index) => button.addEventListener('click', () => {
        specialtyTabs.classList.remove('auto');
        showSpecialty(index);
    }));

    specialtyPanel.addEventListener('touchstart', () => specialtyPanel.classList.add('holding'), { passive: true }); // The bar waits while the finger is down
    ['touchend', 'touchcancel'].forEach(type => specialtyPanel.addEventListener(type, () => specialtyPanel.classList.remove('holding')));

    /* ==========================================
       7B. CONTACT (writes the WhatsApp message from the chosen options)
       ========================================== */
    const quoteText = document.getElementById('quote-text');
    const quoteOptions = Array.from(document.querySelectorAll('.quote-chip input'));

    function updateQuote() {
        const chosen = quoteOptions.filter(option => option.checked).map(option => option.value);
        const detail = quoteText.value.trim();
        let message = 'Hola, vi el portafolio de devIA';
        if (chosen.length) message += `. Me interesa: ${new Intl.ListFormat('es').format(chosen)}.`;
        else message += detail ? '.' : ' y me gustaría conversar sobre un proyecto.';
        if (detail) message += ` ${detail}`;
        document.getElementById('quote-message').textContent = message;
        document.getElementById('quote-btn').href = `https://wa.me/593996332723?text=${encodeURIComponent(message)}`;
    }

    quoteOptions.forEach(option => option.addEventListener('change', updateQuote));
    quoteText.addEventListener('input', updateQuote);
    updateQuote(); // Browsers may restore what was typed before a reload

    /* ==========================================
       8. PORTFOLIO CONTROLLER (Hover Play/Pause & Mobile Expand Toggle)
       ========================================== */
    // The WhatsApp link must not toggle the card it lives in
    document.querySelectorAll('.project-whatsapp').forEach(link => {
        link.addEventListener('click', e => e.stopPropagation());
    });

    const projectCards = document.querySelectorAll('#portfolio .project-card');
    const portfolioVideos = Array.from(document.querySelectorAll('#portfolio .project-video'));

    function pausePortfolioVideos() {
        portfolioVideos.forEach(video => video.pause());
    }

    function showPoster(video) {
        if (!video.dataset.poster) return;
        video.poster = video.dataset.poster;
        video.removeAttribute('data-poster');
    }

    function loadVideo(video) {
        const sources = video.querySelectorAll('source[data-src]');
        if (!sources.length) return false;
        sources.forEach(source => {
            source.src = source.dataset.src;
            source.removeAttribute('data-src');
        });
        video.preload = 'auto';
        video.load();
        return true;
    }

    // One at a time, so the videos do not compete for the connection
    function warmUpVideos() {
        const portfolio = document.getElementById('portfolio');
        const connection = navigator.connection || {};
        if (!portfolio.classList.contains('active') || connection.saveData || /2g/.test(connection.effectiveType || '')) return;
        const next = portfolioVideos.find(video => video.querySelector('source[data-src]'));
        if (!next) return;
        next.addEventListener('canplay', warmUpVideos, { once: true });
        loadVideo(next);
    }

    function playPortfolioVideo(video) {
        if (document.hidden || !video.closest('.panel').classList.contains('active')) return;
        loadVideo(video);
        const playback = video.play();
        if (playback) playback.catch(() => {});
    }

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) pausePortfolioVideos();
        else if (document.getElementById('portfolio').classList.contains('active')) {
            if (window.innerWidth <= 768) playPortfolioPage();
            else projectCards.forEach(card => {
                if (card.matches(':hover') || card.classList.contains('expanded')) {
                    const video = card.querySelector('.project-video');
                    if (video) playPortfolioVideo(video);
                }
            });
        }
    });

    projectCards.forEach(card => {
        const video = card.querySelector('.project-video');
        
        if (video) {
            // Load media only when it is about to play.
            video.preload = 'none';

            // Desktop hover play
            card.addEventListener('mouseenter', () => {
                if (window.innerWidth > 768) {
                    const playPromise = playPortfolioVideo(video);
                    if (playPromise !== undefined) {
                        playPromise.catch(error => {
                            console.warn("Video play was interrupted or blocked:", error);
                        });
                    }
                }
            });

            // Desktop hover pause
            card.addEventListener('mouseleave', () => {
                if (window.innerWidth > 768) {
                    video.pause();
                    video.currentTime = 0;
                }
            });
        }

        // Desktop expand toggling (not on mobile — mobile uses its own carousel)
        card.addEventListener('click', () => {
            if (window.innerWidth > 768 && window.innerWidth <= 1024) {
                const isAlreadyExpanded = card.classList.contains('expanded');
                projectCards.forEach(c => {
                    c.classList.remove('expanded');
                    const v = c.querySelector('.project-video');
                    if (v) { v.pause(); v.currentTime = 0; }
                });
                if (!isAlreadyExpanded) {
                    card.classList.add('expanded');
                    if (video) {
                        const playPromise = playPortfolioVideo(video);
                        if (playPromise !== undefined) playPromise.catch(() => {});
                    }
                }
            }
        });
    });

    /* ==========================================
       8B. MOBILE PORTFOLIO CAROUSEL (Image-2 Style)
       ========================================== */
    const CARDS_PER_PAGE = 2;
    const allProjectCards = Array.from(projectCards);
    const portfolioPanel = document.getElementById('portfolio');
    const portfolioGrid = document.querySelector('.portfolio-grid');
    const portfolioDots = Array.from(document.querySelectorAll('.portfolio-dots button'));
    const pageOf = card => Math.floor(allProjectCards.indexOf(card) / CARDS_PER_PAGE);
    let portfolioPage = 0;

    function closeProjectDetail() {
        allProjectCards.forEach(card => card.classList.remove('mobile-detail-open'));
        portfolioGrid.classList.remove('open-1', 'open-2');
    }

    function markPortfolioPage(page) {
        portfolioPage = page;
        closeProjectDetail();
        allProjectCards.forEach(card => {
            card.classList.toggle('on-page', pageOf(card) === page);
            // The neighbours need their picture ready before the finger brings them in
            const distance = Math.abs(pageOf(card) - page);
            if (portfolioPanel.classList.contains('active') && (distance <= 1 || distance === portfolioDots.length - 1)) {
                showPoster(card.querySelector('.project-video'));
            }
        });
        portfolioDots.forEach((dot, i) => {
            if (i === page) dot.setAttribute('aria-current', 'true');
            else dot.removeAttribute('aria-current');
        });
    }

    function playPortfolioPage() {
        allProjectCards.forEach(card => {
            const video = card.querySelector('.project-video');
            if (pageOf(card) === portfolioPage) playPortfolioVideo(video);
            else video.pause();
        });
    }

    const portfolioSlides = makeCarousel(
        portfolioPanel,
        portfolioDots.map((dot, page) => allProjectCards.filter(card => pageOf(card) === page)),
        markPortfolioPage,
        playPortfolioPage,
        () => {}
    );
    portfolioDots.forEach((dot, page) => dot.addEventListener('click', () => portfolioSlides.glide(page)));
    markPortfolioPage(0);

    function initMobilePortfolio() {
        portfolioSlides.jump(0);
        markPortfolioPage(0);
        playPortfolioPage();
    }

    const mobileViewport = window.matchMedia('(max-width: 768px)');
    mobileViewport.addEventListener('change', () => {
        pausePortfolioVideos();
        const portfolioOpen = portfolioPanel.classList.contains('active');
        if (mobileHero) mobileHero.classList.toggle('hidden', mobileViewport.matches && !!document.querySelector('.panel.active'));
        if (!portfolioOpen) return;
        if (mobileViewport.matches) playPortfolioPage();
        else portfolioVideos.forEach(showPoster);
    });

    document.querySelector('.mobile-detail-back').addEventListener('click', closeProjectDetail);

    // Tap anywhere on a project to open its details
    allProjectCards.forEach((card, i) => {
        card.addEventListener('click', e => {
            // While reading, touching the text does not close it: only "Volver" or the video do
            if (window.innerWidth > 768 || e.target.closest('.mobile-detail-panel')) return;
            const willOpen = !card.classList.contains('mobile-detail-open');
            closeProjectDetail();
            card.classList.toggle('mobile-detail-open', willOpen);
            portfolioGrid.classList.toggle(`open-${i % CARDS_PER_PAGE + 1}`, willOpen);
        });
    });

    // Once the home page is ready, fetch what the panels need so they open complete
    window.addEventListener('load', () => {
        const warmUp = () => {
            if (document.fonts) document.fonts.load('400 1em Inter');
            document.querySelectorAll('.panel img[loading="lazy"]').forEach(img => { img.loading = 'eager'; });
        };
        if ('requestIdleCallback' in window) requestIdleCallback(warmUp, { timeout: 1500 });
        else setTimeout(warmUp, 600);
    });

    // Direct links such as /#portfolio
    if (location.hash) syncPanelWithUrl();
});
