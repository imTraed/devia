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
        // (on mobile, page by page: see showMobilePortfolioPage)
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

    function showSpecialty(index) {
        const current = specialtyRows.findIndex(row => row.classList.contains('open'));
        if (index === current) return;
        const next = (index + specialtyRows.length) % specialtyRows.length;
        specialtyPanel.style.setProperty('--spec-dir', index > current ? 1 : -1);
        specialtyRows.forEach((row, i) => row.classList.toggle('open', i === next));
        specialtyShots.forEach((shot, i) => shot.classList.toggle('show', i === next));
        specialtyButtons.forEach((button, i) => {
            if (i === next) button.setAttribute('aria-current', 'true');
            else button.removeAttribute('aria-current');
        });
        playSpecialty();
    }

    specialtyRows.forEach((row, index) => {
        const open = () => showSpecialty(index);
        ['focus', 'click'].forEach(type => row.addEventListener(type, open));
        // Only the mouse opens on hover: a finger may just be starting a swipe
        row.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') open(); });
    });

    // Phones: it advances when the bar is full, until the visitor takes over
    specialtyTabs.addEventListener('animationend', () => {
        showSpecialty(specialtyRows.findIndex(row => row.classList.contains('open')) + 1);
    });
    specialtyButtons.forEach((button, index) => button.addEventListener('click', () => {
        specialtyTabs.classList.remove('auto');
        showSpecialty(index);
    }));

    // Phones: swiping up or left goes to the next one, down or right to the previous one
    let swipeStart = null;
    specialtyPanel.addEventListener('touchstart', e => {
        swipeStart = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
        specialtyPanel.classList.add('holding'); // The bar waits while the finger is down
    }, { passive: true });
    specialtyPanel.addEventListener('touchcancel', () => {
        swipeStart = null;
        specialtyPanel.classList.remove('holding');
    });
    specialtyPanel.addEventListener('touchend', e => {
        specialtyPanel.classList.remove('holding');
        if (!swipeStart || window.innerWidth > 768) return;
        const x = swipeStart.x - e.changedTouches[0].clientX;
        const y = swipeStart.y - e.changedTouches[0].clientY;
        swipeStart = null;
        const vertical = Math.abs(y) > Math.abs(x);
        if (Math.max(Math.abs(x), Math.abs(y)) < 40) return;
        // Very low screens do scroll: leave the vertical gesture alone there
        if (vertical && specialtyPanel.scrollHeight > specialtyPanel.clientHeight + 2) return;
        specialtyTabs.classList.remove('auto');
        const current = specialtyRows.findIndex(row => row.classList.contains('open'));
        showSpecialty(current + ((vertical ? y : x) > 0 ? 1 : -1));
    }, { passive: true });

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
            if (window.innerWidth <= 768) showMobilePortfolioPage(mobilePortfolioPage);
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
    let mobilePortfolioPage = 0;
    const CARDS_PER_PAGE = 2;
    const allProjectCards = Array.from(projectCards);
    const totalPages = Math.ceil(allProjectCards.length / CARDS_PER_PAGE);

    const mobileViewport = window.matchMedia('(max-width: 768px)');
    mobileViewport.addEventListener('change', () => {
        pausePortfolioVideos();
        const portfolioOpen = document.getElementById('portfolio').classList.contains('active');
        if (mobileHero) mobileHero.classList.toggle('hidden', mobileViewport.matches && !!document.querySelector('.panel.active'));
        if (mobileViewport.matches && portfolioOpen) {
            showMobilePortfolioPage(mobilePortfolioPage);
        } else if (!mobileViewport.matches) {
            allProjectCards.forEach(card => {
                card.style.removeProperty('display');
                const video = card.querySelector('.project-video');
                if (video) {
                    if (portfolioOpen) showPoster(video);
                    video.style.removeProperty('opacity');
                    video.style.removeProperty('filter');
                }
            });
        }
    });

    function initMobilePortfolio() {
        if (window.innerWidth > 768) return;
        mobilePortfolioPage = 0;
        showMobilePortfolioPage(0);
    }

    function showMobilePortfolioPage(page) {
        mobilePortfolioPage = page;
        const start = page * CARDS_PER_PAGE;
        const end = start + CARDS_PER_PAGE;

        allProjectCards.forEach((card, i) => {
            const video = card.querySelector('.project-video');
            if (i >= start && i < end) {
                card.style.display = 'flex';
                card.classList.remove('mobile-detail-open');
                // Auto-play video
                if (video) {
                    showPoster(video);
                    video.style.opacity = '1';
                    video.style.filter = 'brightness(0.6)';
                    const p = playPortfolioVideo(video);
                    if (p !== undefined) p.catch(() => {});
                }
            } else {
                card.style.display = 'none';
                if (video) { video.pause(); video.currentTime = 0; }
            }
        });

        // Update arrow states
        const prevBtn = document.getElementById('portfolio-prev');
        const nextBtn = document.getElementById('portfolio-next');
        if (prevBtn) prevBtn.style.opacity = page === 0 ? '0.3' : '1';
        if (nextBtn) nextBtn.style.opacity = page >= totalPages - 1 ? '0.3' : '1';
    }

    // Arrow button listeners
    const prevBtn = document.getElementById('portfolio-prev');
    const nextBtn = document.getElementById('portfolio-next');
    if (prevBtn) {
        prevBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (mobilePortfolioPage > 0) showMobilePortfolioPage(mobilePortfolioPage - 1);
        });
    }
    if (nextBtn) {
        nextBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (mobilePortfolioPage < totalPages - 1) showMobilePortfolioPage(mobilePortfolioPage + 1);
        });
    }

    // Mobile detail toggle - click anywhere on project card to toggle details
    document.querySelectorAll('.project-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (window.innerWidth <= 768) {
                card.classList.toggle('mobile-detail-open');
            }
        });
    });

    /* ==========================================
       9B. ENGINEERING FAQ ACCORDION (MOBILE)
       ========================================== */
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        const toggle = () => {
            const willOpen = !item.classList.contains('active');
            faqItems.forEach(other => {
                const open = other === item && willOpen;
                other.classList.toggle('active', open);
                other.querySelector('.faq-question').setAttribute('aria-expanded', open);
            });
        };
        question.addEventListener('click', toggle);
        question.addEventListener('keydown', e => {
            if (e.key !== 'Enter' && e.key !== ' ') return;
            e.preventDefault();
            toggle();
        });
    });

    /* ==========================================
       9. SWIPE-UP TO CLOSE PANELS (Mobile Gesture Navigation)
       ========================================== */
    panels.forEach(panel => {
        if (panel.id === 'specialties') return; // There, swiping changes the service
        let touchStartY = 0;
        let touchStartX = 0;

        panel.addEventListener('touchstart', (e) => {
            if (window.innerWidth <= 768) {
                touchStartY = e.touches[0].clientY;
                touchStartX = e.touches[0].clientX;
            }
        }, { passive: true });

        panel.addEventListener('touchend', (e) => {
            if (window.innerWidth <= 768 && !e.target.closest('textarea')) {
                const touchEndY = e.changedTouches[0].clientY;
                const touchEndX = e.changedTouches[0].clientX;
                const deltaY = touchStartY - touchEndY; // Positive means swiping UP (finger moves up)
                const deltaX = Math.abs(touchStartX - touchEndX);

                // Swipe-up threshold: 70px vertical displacement, mainly vertical swipe
                if (deltaY > 70 && deltaX < 50) {
                    // Check if scroll is at or near the absolute bottom of this panel
                    const isAtBottom = panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 12;
                    if (isAtBottom) {
                        requestClose();
                    }
                }
            }
        }, { passive: true });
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
