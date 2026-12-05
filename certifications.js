/**
 * SHAIK HAZIBEE - CERTIFICATIONS INTERACTIVE ENGINE
 * Features:
 * - Dynamic data loading from certifications.json (with inline fallback for local file://)
 * - 3D Card Deck stacking with organic breathing float
 * - FLIP Curved Logo Flight animation from front card cluster to destination card badge slots
 * - Staggered card unstacking into responsive gallery grid
 * - "What I Learned" staggered bullet point slide-in
 * - "Stack them back" seamless reverse flight and deck folding
 * - Fullscreen certificate lightbox with zoom animation
 * - 3D card tilt on mouse hover
 * - Full reduced-motion accessibility support
 */

(function () {
  'use strict';

  // Fallback data in case opened via file:// protocol where fetch() is blocked by browser CORS
  const DEFAULT_CERTIFICATIONS = [
    {
      id: "oracle-cloud-foundations",
      title: "Oracle Cloud Infrastructure 2025 Certified Foundations Associate",
      shortTitle: "OCI Cloud Foundations Associate",
      issuer: "Oracle Corporation",
      category: "Cloud",
      issuerCategory: "Cloud Architecture & Infrastructure",
      issueDate: "October 30, 2025",
      validUntil: "October 30, 2027",
      credentialId: "103010541OCI25FNDCFA",
      verifyUrl: "https://catalog-education.oracle.com",
      image: "assets/certifications/oracle_cloud_foundations.png",
      issuerLogo: "assets/certifications/logos/oracle_cloud.png",
      badgeColor: "#f80000",
      accentColor: "#f97316",
      learnedPoints: [
        "Core cloud computing models (IaaS, PaaS, SaaS) and OCI high-availability global architecture",
        "IAM security access control, compartment isolation policies, and cloud governance"
      ]
    },
    {
      id: "redhat-python-programming",
      title: "Python Programming with Red Hat (AD141 - RHA)",
      shortTitle: "Red Hat Python Programming (AD141)",
      issuer: "Red Hat",
      category: "Programming",
      issuerCategory: "Enterprise Automation & Scripting",
      issueDate: "September 08, 2025",
      validUntil: "Lifetime Credential",
      credentialId: "AD141-RHA-Ver9.0 (32 Credit Hours)",
      verifyUrl: "https://www.credly.com/badges/08ada607-e94c-4017-a18f-a4ee0fefba04",
      image: "assets/certifications/redhat_python_programming.png",
      issuerLogo: "assets/certifications/logos/redhat.png",
      badgeColor: "#ee0000",
      accentColor: "#ef4444",
      learnedPoints: [
        "Enterprise Python architecture, functional paradigms, and standard library mastery",
        "Automated system scripting, Linux environment integration, and REST API testing"
      ]
    },
    {
      id: "cisco-c-essentials",
      title: "C Essentials 1 — Basics of C Programming",
      shortTitle: "Cisco C Essentials 1",
      issuer: "Cisco Networking Academy",
      category: "Programming",
      issuerCategory: "Systems Programming & Architecture",
      issueDate: "September 04, 2025",
      validUntil: "Lifetime Credential",
      credentialId: "1NC24CD044-CISCO-C1",
      verifyUrl: "https://www.netacad.com",
      image: "assets/certifications/cisco_c_essentials.png",
      issuerLogo: "assets/certifications/logos/cisco.png",
      badgeColor: "#049fd9",
      accentColor: "#00b4d8",
      learnedPoints: [
        "Low-level memory architecture, bitwise operations, and foundational C syntax",
        "Pointer manipulation, dynamic heap allocation (malloc/free), and array data structures"
      ]
    },
    {
      id: "oracle-java-fundamentals",
      title: "Java Fundamentals — English",
      shortTitle: "Oracle Java Fundamentals",
      issuer: "Oracle Academy",
      category: "Programming",
      issuerCategory: "Object-Oriented Software Engineering",
      issueDate: "April 25, 2026",
      validUntil: "Lifetime Credential",
      credentialId: "1NC24CD044-ORACLE-JAVA",
      verifyUrl: "https://academy.oracle.com",
      image: "assets/certifications/oracle_java_fundamentals.png",
      issuerLogo: "assets/certifications/logos/oracle_academy.png",
      badgeColor: "#ca8a04",
      accentColor: "#eab308",
      learnedPoints: [
        "Object-Oriented Programming (OOP): Inheritance, Polymorphism, and Encapsulation",
        "Java Collections Framework (ArrayList, HashMap) and structured exception handling"
      ]
    },
    {
      id: "vibexathon-hackathon",
      title: "VibeXathon 1.0 — 24-Hour State Level Hackathon",
      shortTitle: "VibeXathon 1.0 Hackathon Award",
      issuer: "NCET & VibeXathon",
      category: "Hackathon",
      issuerCategory: "Rapid Prototyping & AI Hackathon",
      issueDate: "March 17, 2026",
      validUntil: "Honorary Recognition",
      credentialId: "NCET-VX26-APP-HAZIBEE",
      verifyUrl: "https://nagarjunaeducation.com",
      image: "assets/certifications/vibexathon_hackathon_appreciation.png",
      issuerLogo: "assets/certifications/logos/vibexathon.png",
      badgeColor: "#8b5cf6",
      accentColor: "#a855f7",
      learnedPoints: [
        "24-hour sprint prototyping: rapid software engineering and machine learning deployment",
        "Cross-functional agile teamwork, Git version control, and technical jury pitching"
      ]
    }
  ];

  let certificationsData = [];
  let isStacked = true;
  let isAnimating = false;
  let activeFilter = 'all';

  // DOM Elements
  const deckContainer = document.getElementById('deckContainer');
  const deckWrapper = document.getElementById('deckWrapper');
  const frontCard = document.getElementById('frontCard');
  const logoCluster = document.getElementById('logoCluster');
  const gridContainer = document.getElementById('certificationsGrid');
  const btnStackToggle = document.getElementById('btnStackToggle');
  const filterPills = document.querySelectorAll('.filter-pill');
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxIssuer = document.getElementById('lightboxIssuer');
  const lightboxDate = document.getElementById('lightboxDate');
  const lightboxCredId = document.getElementById('lightboxCredId');
  const btnVerifyCred = document.getElementById('btnVerifyCred');

  // Check reduced motion preference
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /**
   * Sound effect synthesis for delightful tactile feedback
   */
  function playSoftTone(freq, type = 'sine', duration = 0.08) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      // Audio autoplay policy catch
    }
  }

  /**
   * Initialize App: Load Data and Render
   */
  async function init() {
    try {
      const resp = await fetch('certifications.json');
      if (resp.ok) {
        certificationsData = await resp.json();
      } else {
        certificationsData = DEFAULT_CERTIFICATIONS;
      }
    } catch (e) {
      console.warn("Using embedded fallback certifications data:", e);
      certificationsData = DEFAULT_CERTIFICATIONS;
    }

    renderClusterLogos();
    renderGridCards();
    setupEventListeners();
  }

  /**
   * Render Logos in Front Card Badge Cluster
   */
  function renderClusterLogos() {
    if (!logoCluster) return;
    logoCluster.innerHTML = '';

    certificationsData.forEach((cert, idx) => {
      const logoEl = document.createElement('div');
      logoEl.className = `cluster-logo-item logo-pos-${idx + 1}`;
      logoEl.setAttribute('data-id', cert.id);
      logoEl.setAttribute('title', `${cert.title} (${cert.issuer})`);
      logoEl.innerHTML = `
        <img src="${cert.issuerLogo}" alt="${cert.issuer} Logo" loading="eager">
      `;
      logoCluster.appendChild(logoEl);
    });
  }

  /**
   * Render Responsive Certification Cards in Grid
   */
  function renderGridCards() {
    if (!gridContainer) return;
    gridContainer.innerHTML = '';

    certificationsData.forEach((cert, idx) => {
      const card = document.createElement('article');
      card.className = 'cert-card';
      card.setAttribute('data-id', cert.id);
      card.setAttribute('data-category', cert.category || 'all');
      card.style.opacity = '0';
      card.style.display = 'none';

      // Bullet points HTML
      const pointsHtml = cert.learnedPoints.map(pt => `
        <li class="learned-point-item">
          <span class="point-bullet" style="color: ${cert.badgeColor || '#ca8a04'};">◆</span>
          <span>${pt}</span>
        </li>
      `).join('');

      card.innerHTML = `
        <!-- Certificate Image Media Box -->
        <div class="card-media-wrapper" onclick="openLightbox('${cert.id}')">
          <img 
            src="${cert.image}" 
            alt="${cert.title}" 
            class="cert-thumb-img" 
            loading="lazy"
          >
          <div class="card-view-overlay">
            <span class="overlay-pill-badge">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              View Full Certificate
            </span>
          </div>
        </div>

        <!-- Target Slot for Flying Issuer Logo Badge -->
        <div class="card-issuer-badge-slot" id="badge-slot-${cert.id}" title="${cert.issuer}">
          <img src="${cert.issuerLogo}" alt="${cert.issuer} Logo" loading="lazy">
        </div>

        <!-- Body Content -->
        <div class="card-body-content">
          <div class="card-category-meta">
            <span class="card-category-tag" style="color: ${cert.badgeColor || '#ca8a04'};">
              ${cert.issuerCategory || cert.issuer}
            </span>
            <span class="card-date-badge">${cert.issueDate}</span>
          </div>

          <h3 class="card-title">${cert.title}</h3>
          
          <div class="card-issuer-name">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
            </svg>
            <span>${cert.issuer}</span>
          </div>

          <!-- "What I Learned" Section -->
          <div class="card-learned-section">
            <div class="learned-heading-wrap">
              <span class="learned-heading">What I Learned</span>
              <span class="learned-heading-line"></span>
            </div>
            <ul class="learned-points-list">
              ${pointsHtml}
            </ul>
          </div>

          <!-- Card Footer Strip -->
          <div class="card-footer-strip">
            <span>ID: ${cert.credentialId.split(' ')[0]}</span>
            <button class="btn-open-cert" onclick="openLightbox('${cert.id}')">
              Expand Certificate ↗
            </button>
          </div>
        </div>
      `;

      gridContainer.appendChild(card);

      // Setup 3D mouse tilt
      setupCardTilt(card);
    });
  }

  /**
   * 3D Perspective Tilt on Mouse Movement
   */
  function setupCardTilt(card) {
    card.addEventListener('mousemove', (e) => {
      if (isStacked || prefersReducedMotion) return;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -6;
      const rotateY = ((x - centerX) / centerX) * 6;

      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
    });

    card.addEventListener('mouseleave', () => {
      if (isStacked || prefersReducedMotion) return;
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
    });
  }

  /**
   * FLIP & GSAP: UNSTACK CARDS & FLY LOGOS TO CARD CORNERS
   */
  function unstackCards() {
    if (isAnimating) return;
    isAnimating = true;
    playSoftTone(520, 'triangle', 0.15);

    const cards = Array.from(document.querySelectorAll('.cert-card'));
    const clusterLogos = Array.from(document.querySelectorAll('.cluster-logo-item'));
    const deckRect = deckWrapper.getBoundingClientRect();

    // Update Button UI
    btnStackToggle.innerHTML = `
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
      </svg>
      <span>Stack Them Back</span>
    `;

    // 1. If user prefers reduced motion: Instant Clean Crossfade
    if (prefersReducedMotion || typeof gsap === 'undefined') {
      deckContainer.style.display = 'none';
      cards.forEach(card => {
        card.style.display = 'flex';
        card.style.opacity = '1';
        card.style.transform = 'none';
      });
      isStacked = false;
      isAnimating = false;
      return;
    }

    // 2. Prepare FLIP: Record starting positions of logos in the cluster
    const logoStartRects = new Map();
    clusterLogos.forEach(logo => {
      const id = logo.getAttribute('data-id');
      logoStartRects.set(id, logo.getBoundingClientRect());
    });

    // 3. Make grid cards visible in DOM to calculate their final layout coordinates
    cards.forEach(card => {
      card.style.display = 'flex';
      card.style.opacity = '0';
      // Hide destination badge slot initially (until flying logo arrives)
      const slot = card.querySelector('.card-issuer-badge-slot');
      if (slot) slot.style.opacity = '0';
    });

    // 4. Create and launch flying logo clones
    const flyingClones = [];
    certificationsData.forEach((cert, idx) => {
      const startRect = logoStartRects.get(cert.id);
      const cardEl = document.querySelector(`.cert-card[data-id="${cert.id}"]`);
      const targetSlot = cardEl ? cardEl.querySelector('.card-issuer-badge-slot') : null;

      if (startRect && targetSlot) {
        const endRect = targetSlot.getBoundingClientRect();

        // Create flying clone
        const clone = document.createElement('div');
        clone.className = 'flying-logo-clone';
        clone.innerHTML = `<img src="${cert.issuerLogo}" alt="${cert.issuer}">`;
        clone.style.left = `${startRect.left}px`;
        clone.style.top = `${startRect.top}px`;
        clone.style.width = `${startRect.width}px`;
        clone.style.height = `${startRect.height}px`;
        document.body.appendChild(clone);
        flyingClones.push({ clone, endRect, targetSlot, idx, cardEl });
      }
    });

    // 5. Fade out and lift front deck wrapper
    gsap.to(deckWrapper, {
      opacity: 0,
      scale: 0.9,
      duration: 0.45,
      ease: 'power2.in',
      onComplete: () => {
        deckContainer.style.display = 'none';
      }
    });

    // 6. Stagger cards flying from deck center to their assigned grid positions
    cards.forEach((card, idx) => {
      const cardRect = card.getBoundingClientRect();
      const deltaX = (deckRect.left + deckRect.width / 2) - (cardRect.left + cardRect.width / 2);
      const deltaY = (deckRect.top + deckRect.height / 2) - (cardRect.top + cardRect.height / 2);

      gsap.fromTo(card, 
        {
          x: deltaX,
          y: deltaY,
          scale: 0.85,
          rotation: (idx % 2 === 0 ? 5 : -5),
          opacity: 0
        },
        {
          x: 0,
          y: 0,
          scale: 1,
          rotation: 0,
          opacity: 1,
          duration: 0.85,
          ease: 'power3.out',
          delay: idx * 0.08,
          onStart: () => {
            playSoftTone(400 + idx * 60, 'sine', 0.06);
          }
        }
      );
    });

    // 7. Arc Flight of Issuer Logos landing in top-right corner badges
    flyingClones.forEach(({ clone, endRect, targetSlot, idx, cardEl }) => {
      const flightDuration = 0.9 + idx * 0.04;
      const arcOffset = -40 - (idx * 8); // Curved path lift

      gsap.to(clone, {
        left: endRect.left,
        top: endRect.top,
        width: endRect.width,
        height: endRect.height,
        rotation: (idx % 2 === 0 ? 360 : -360),
        duration: flightDuration,
        ease: 'power2.inOut',
        delay: idx * 0.05,
        onComplete: () => {
          // Bounce into place
          targetSlot.style.opacity = '1';
          gsap.fromTo(targetSlot, 
            { scale: 1.4 }, 
            { scale: 1, duration: 0.45, ease: 'back.out(2.5)' }
          );
          clone.remove();
          playSoftTone(700 + idx * 50, 'sine', 0.05);

          // Stagger reveal of "What I Learned" bullet points once card has settled
          const points = cardEl.querySelectorAll('.learned-point-item');
          gsap.fromTo(points,
            { opacity: 0, y: 14 },
            { opacity: 1, y: 0, duration: 0.35, stagger: 0.07, ease: 'power2.out' }
          );
        }
      });
    });

    // Animation completed state
    setTimeout(() => {
      isStacked = false;
      isAnimating = false;
    }, 1100);
  }

  /**
   * FLIP & GSAP: STACK CARDS BACK & RETURN LOGOS TO FRONT DECK
   */
  function stackCardsBack() {
    if (isAnimating) return;
    isAnimating = true;
    playSoftTone(440, 'triangle', 0.15);

    const cards = Array.from(document.querySelectorAll('.cert-card'));
    const clusterLogos = Array.from(document.querySelectorAll('.cluster-logo-item'));

    // Update Button UI
    btnStackToggle.innerHTML = `
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
      </svg>
      <span>Explore Stack</span>
    `;

    // 1. Reduced motion fallback
    if (prefersReducedMotion || typeof gsap === 'undefined') {
      cards.forEach(card => card.style.display = 'none');
      deckContainer.style.display = 'flex';
      deckWrapper.style.opacity = '1';
      deckWrapper.style.transform = 'none';
      isStacked = true;
      isAnimating = false;
      return;
    }

    // 2. Prepare Deck container at center
    deckContainer.style.display = 'flex';
    deckWrapper.style.opacity = '0';
    deckWrapper.style.transform = 'scale(0.85)';
    const deckRect = deckWrapper.getBoundingClientRect();

    // 3. Stagger-fade out the bullet points
    cards.forEach(card => {
      const points = card.querySelectorAll('.learned-point-item');
      gsap.to(points, { opacity: 0, y: -6, duration: 0.25, stagger: 0.03 });
    });

    // 4. Reverse Flying Logos: Lift from card corner badges and fly back to front card cluster
    const flyingClones = [];
    certificationsData.forEach((cert, idx) => {
      const cardEl = document.querySelector(`.cert-card[data-id="${cert.id}"]`);
      const sourceSlot = cardEl ? cardEl.querySelector('.card-issuer-badge-slot') : null;
      const targetClusterLogo = document.querySelector(`.cluster-logo-item[data-id="${cert.id}"]`);

      if (sourceSlot && targetClusterLogo) {
        const startRect = sourceSlot.getBoundingClientRect();
        const endRect = targetClusterLogo.getBoundingClientRect();

        const clone = document.createElement('div');
        clone.className = 'flying-logo-clone';
        clone.innerHTML = `<img src="${cert.issuerLogo}" alt="${cert.issuer}">`;
        clone.style.left = `${startRect.left}px`;
        clone.style.top = `${startRect.top}px`;
        clone.style.width = `${startRect.width}px`;
        clone.style.height = `${startRect.height}px`;
        document.body.appendChild(clone);

        sourceSlot.style.opacity = '0';
        targetClusterLogo.style.opacity = '0';
        flyingClones.push({ clone, endRect, targetClusterLogo, idx });
      }
    });

    // 5. Cards fly from grid into center deck stack
    cards.forEach((card, idx) => {
      const cardRect = card.getBoundingClientRect();
      const deltaX = (deckRect.left + deckRect.width / 2) - (cardRect.left + cardRect.width / 2);
      const deltaY = (deckRect.top + deckRect.height / 2) - (cardRect.top + cardRect.height / 2);

      gsap.to(card, {
        x: deltaX,
        y: deltaY,
        scale: 0.8,
        rotation: (idx % 2 === 0 ? -4 : 4),
        opacity: 0,
        duration: 0.75,
        ease: 'power3.in',
        delay: idx * 0.05,
        onComplete: () => {
          card.style.display = 'none';
          card.style.transform = 'none';
        }
      });
    });

    // 6. Flying logos return to cluster
    flyingClones.forEach(({ clone, endRect, targetClusterLogo, idx }) => {
      gsap.to(clone, {
        left: endRect.left,
        top: endRect.top,
        width: endRect.width,
        height: endRect.height,
        rotation: (idx % 2 === 0 ? -360 : 360),
        duration: 0.85,
        ease: 'power2.inOut',
        delay: idx * 0.04,
        onComplete: () => {
          targetClusterLogo.style.opacity = '1';
          gsap.fromTo(targetClusterLogo, 
            { scale: 1.3 }, 
            { scale: 1, duration: 0.35, ease: 'back.out(2)' }
          );
          clone.remove();
        }
      });
    });

    // 7. Fade in and restore front deck wrapper
    gsap.to(deckWrapper, {
      opacity: 1,
      scale: 1,
      duration: 0.65,
      delay: 0.45,
      ease: 'power3.out',
      onComplete: () => {
        isStacked = true;
        isAnimating = false;
        playSoftTone(600, 'sine', 0.1);
      }
    });
  }

  /**
   * Toggle between Stacked Deck and Grid View
   */
  function toggleStack() {
    if (isStacked) {
      unstackCards();
    } else {
      stackCardsBack();
    }
  }

  /**
   * Filter Cards in Grid View
   */
  function applyFilter(category) {
    activeFilter = category;
    filterPills.forEach(p => {
      p.classList.toggle('active', p.getAttribute('data-filter') === category);
    });

    if (isStacked) {
      // If currently stacked, unstack first
      unstackCards();
    }

    const cards = document.querySelectorAll('.cert-card');
    cards.forEach(card => {
      const cardCat = card.getAttribute('data-category');
      const matches = (category === 'all' || cardCat === category);
      if (matches) {
        card.style.display = 'flex';
        gsap.to(card, { opacity: 1, scale: 1, duration: 0.35, ease: 'power2.out' });
      } else {
        gsap.to(card, { 
          opacity: 0, 
          scale: 0.95, 
          duration: 0.25, 
          onComplete: () => { card.style.display = 'none'; } 
        });
      }
    });
  }

  /**
   * Fullscreen Certificate Lightbox
   */
  window.openLightbox = function(certId) {
    const cert = certificationsData.find(c => c.id === certId);
    if (!cert || !lightboxModal) return;

    lightboxImg.src = cert.image;
    lightboxTitle.textContent = cert.title;
    lightboxIssuer.textContent = cert.issuer;
    lightboxDate.textContent = `Issued: ${cert.issueDate}`;
    lightboxCredId.textContent = `Credential ID: ${cert.credentialId}`;

    if (cert.verifyUrl) {
      btnVerifyCred.href = cert.verifyUrl;
      btnVerifyCred.style.display = 'inline-flex';
    } else {
      btnVerifyCred.style.display = 'none';
    }

    lightboxModal.classList.add('active');
    document.body.style.overflow = 'hidden';
    playSoftTone(560, 'sine', 0.08);
  };

  window.closeLightbox = function() {
    if (!lightboxModal) return;
    lightboxModal.classList.remove('active');
    document.body.style.overflow = '';
  };

  /**
   * Setup Event Listeners
   */
  function setupEventListeners() {
    // Deck wrapper click
    if (deckWrapper) {
      deckWrapper.addEventListener('click', () => {
        if (isStacked) unstackCards();
      });
    }

    // Toggle button click
    if (btnStackToggle) {
      btnStackToggle.addEventListener('click', toggleStack);
    }

    // Category filter pills
    filterPills.forEach(pill => {
      pill.addEventListener('click', () => {
        applyFilter(pill.getAttribute('data-filter'));
      });
    });

    // Lightbox close button & backdrop
    const closeBtn = document.getElementById('lightboxCloseBtn');
    if (closeBtn) {
      closeBtn.addEventListener('click', closeLightbox);
    }

    if (lightboxModal) {
      lightboxModal.addEventListener('click', (e) => {
        if (e.target === lightboxModal) {
          closeLightbox();
        }
      });
    }

    // Keyboard Esc key
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightboxModal && lightboxModal.classList.contains('active')) {
        closeLightbox();
      }
    });

    // Window resize debounce: ensure cards and badges remain perfectly aligned
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (!isStacked && !isAnimating) {
          const cards = document.querySelectorAll('.cert-card');
          cards.forEach(card => {
            card.style.transform = 'none';
          });
        }
      }, 150);
    });
  }

  // Initialize once DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();

