document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const filterBtns = document.querySelectorAll('.filter-btn');
    const cards = document.querySelectorAll('.gallery-card');
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxTag = document.getElementById('lightboxTag');
    const lightboxTitle = document.getElementById('lightboxTitle');
    const lightboxDesc = document.getElementById('lightboxDesc');
    const lightboxClose = document.getElementById('lightboxClose');
    const lightboxPrev = document.getElementById('lightboxPrev');
    const lightboxNext = document.getElementById('lightboxNext');
    const currentImgNum = document.getElementById('currentImgNum');
    const totalImgNum = document.getElementById('totalImgNum');

    // State Variables
    let visibleCards = Array.from(cards);
    let currentActiveIndex = 0;

    /* ==========================================
       CATEGORY FILTERING LOGIC
       ========================================== */
    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Remove active class from all buttons
            filterBtns.forEach(b => b.classList.remove('active'));
            
            // Add active class to clicked button
            const activeBtn = e.currentTarget;
            activeBtn.classList.add('active');
            
            const filterValue = activeBtn.getAttribute('data-filter');
            
            // Filter cards
            cards.forEach(card => {
                const category = card.getAttribute('data-category');
                
                if (filterValue === 'all' || category === filterValue) {
                    card.classList.remove('hidden');
                } else {
                    card.classList.add('hidden');
                }
            });

            // Update list of currently visible cards for lightbox navigation
            visibleCards = Array.from(cards).filter(card => !card.classList.contains('hidden'));
            
            // Animate grid entry on filter change
            const grid = document.getElementById('galleryGrid');
            grid.style.transform = 'translateY(10px)';
            grid.style.opacity = '0.7';
            setTimeout(() => {
                grid.style.transform = 'translateY(0)';
                grid.style.opacity = '1';
            }, 100);
        });
    });

    /* ==========================================
       LIGHTBOX LOGIC
       ========================================== */
    
    // Open Lightbox
    cards.forEach(card => {
        card.addEventListener('click', () => {
            // Find index of this card within the currently visible cards
            currentActiveIndex = visibleCards.indexOf(card);
            
            if (currentActiveIndex !== -1) {
                openLightbox(visibleCards[currentActiveIndex]);
            }
        });
    });

    function openLightbox(cardElement) {
        updateLightboxContent(cardElement);
        
        // Open modal
        lightbox.classList.add('active');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden'; // Disable page scrolling
    }

    // Close Lightbox
    function closeLightbox() {
        lightbox.classList.remove('active');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = 'auto'; // Enable page scrolling
        
        // Reset image source after transition finishes to avoid flashes next open
        setTimeout(() => {
            lightboxImg.src = '';
        }, 400);
    }

    lightboxClose.addEventListener('click', closeLightbox);
    
    // Close on clicking backdrop overlay (but not the content itself)
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
            closeLightbox();
        }
    });

    // Update Lightbox UI
    function updateLightboxContent(cardElement) {
        const img = cardElement.querySelector('img');
        const title = cardElement.querySelector('.card-title').textContent;
        const desc = cardElement.querySelector('.card-desc').textContent;
        const category = cardElement.getAttribute('data-category');
        
        // Transition effect - fade out image briefly
        lightboxImg.classList.add('changing');
        
        setTimeout(() => {
            lightboxImg.src = img.src;
            lightboxImg.alt = img.alt;
            
            // Setup Text Metadata
            lightboxTitle.textContent = title;
            lightboxDesc.textContent = desc;
            
            // Setup Tag class and text
            lightboxTag.textContent = category;
            lightboxTag.className = 'category-tag'; // reset
            lightboxTag.classList.add(`${category}-tag`);
            
            // Set dynamic button styling attribute based on sport category
            lightbox.setAttribute('data-active-category', category);
            
            // Update counts
            currentImgNum.textContent = currentActiveIndex + 1;
            totalImgNum.textContent = visibleCards.length;
            
            lightboxImg.classList.remove('changing');
        }, 150);
    }

    // Navigation Controls (Prev/Next)
    function navigateLightbox(direction) {
        if (visibleCards.length <= 1) return;
        
        if (direction === 'next') {
            currentActiveIndex = (currentActiveIndex + 1) % visibleCards.length;
        } else if (direction === 'prev') {
            currentActiveIndex = (currentActiveIndex - 1 + visibleCards.length) % visibleCards.length;
        }
        
        updateLightboxContent(visibleCards[currentActiveIndex]);
    }

    lightboxNext.addEventListener('click', (e) => {
        e.stopPropagation();
        navigateLightbox('next');
    });

    lightboxPrev.addEventListener('click', (e) => {
        e.stopPropagation();
        navigateLightbox('prev');
    });

    /* ==========================================
       KEYBOARD CONTROLS
       ========================================== */
    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('active')) return;
        
        if (e.key === 'Escape') {
            closeLightbox();
        } else if (e.key === 'ArrowRight') {
            navigateLightbox('next');
        } else if (e.key === 'ArrowLeft') {
            navigateLightbox('prev');
        }
    });
});
