/**
 * SHAIK HAZIBEE - EDITORIAL PORTFOLIO ENGINE (REFINED)
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- State ---
  let currentSlideIndex = 0;
  const slides = document.querySelectorAll('.slide-item');
  const navSlideLinks = document.querySelectorAll('.nav-slide-link[data-slide]');
  const watermarkText = document.getElementById('watermarkText');
  const watermarkSub = document.getElementById('watermarkSub');
  const totalSlides = slides.length;

  // Modals
  const projectModalBackdrop = document.getElementById('projectModalBackdrop');
  const resumeModalBackdrop = document.getElementById('resumeModalBackdrop');

  // Subtle Web Audio Feedback (gentle soft clicks)
  let audioCtx = null;
  function playSubtleClick(pitch = 440) {
    try {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(pitch, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(pitch * 0.5, audioCtx.currentTime + 0.04);
      gain.gain.setValueAtTime(0.015, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.04);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.05);
    } catch (e) {
      // Audio optional
    }
  }

  // --- Slide Navigation Function ---
  function goToSlide(targetIndex) {
    if (typeof targetIndex !== 'number' || isNaN(targetIndex)) return;
    if (targetIndex < 0) {
      targetIndex = totalSlides - 1;
    } else if (targetIndex >= totalSlides) {
      targetIndex = 0;
    }

    if (!slides[targetIndex] || !slides[currentSlideIndex]) return;
    if (targetIndex === currentSlideIndex) return;

    playSubtleClick(520);

    // Update active slide class
    slides[currentSlideIndex].classList.remove('active');
    slides[targetIndex].classList.add('active');

    // Update top nav links active state by data-slide match
    navSlideLinks.forEach((link) => {
      const sIndex = parseInt(link.getAttribute('data-slide'), 10);
      link.classList.toggle('active', sIndex === targetIndex);
    });

    // Update watermark text dynamically
    const newWatermark = slides[targetIndex].getAttribute('data-watermark') || 'Shaik';
    const subWatermarks = ['H', '02', '03', '04', '05'];
    
    if (watermarkText) {
      watermarkText.style.opacity = '0';
      setTimeout(() => {
        watermarkText.textContent = newWatermark;
        watermarkText.style.opacity = '';
      }, 180);
    }
    
    if (watermarkSub) {
      watermarkSub.textContent = subWatermarks[targetIndex] || '';
    }

    currentSlideIndex = targetIndex;
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Trigger Education Roadmap Animation when landing on Slide 3 (Journey)
    if (targetIndex === 3) {
      setTimeout(() => {
        if (typeof window.animateRoadmapSequence === 'function') {
          window.animateRoadmapSequence();
        }
      }, 150);
    }
  }

  // Check URL hash on load
  const initialHash = window.location.hash;
  if (initialHash === '#slide-1' || initialHash === '#projects') {
    goToSlide(1);
  } else if (initialHash === '#slide-2' || initialHash === '#skills') {
    goToSlide(2);
  } else if (initialHash === '#slide-3' || initialHash === '#journey') {
    goToSlide(3);
  } else if (initialHash === '#achievements' || initialHash === '#achievementsSection') {
    goToSlide(3);
    setTimeout(() => {
      const ach = document.getElementById('achievementsSection');
      if (ach) ach.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 200);
  } else if (initialHash === '#slide-4' || initialHash === '#contact') {
    goToSlide(4);
  }

  // --- Education Roadmap Controller & Animation Engine ---
  let isRoadmapAnimating = false;

  window.selectRoadmapStep = function(step) {
    if (isRoadmapAnimating) return;
    playSubtleClick(580);

    const stages = document.querySelectorAll('.roadmap-stage');
    const buttons = document.querySelectorAll('.roadmap-step-btn');
    const progressBar = document.getElementById('roadmapAxisProgress');

    // Update buttons
    buttons.forEach(btn => {
      const bStep = btn.getAttribute('data-step');
      btn.classList.toggle('active', (step === 'all' && bStep === 'all') || (bStep == step));
    });

    if (step === 'all') {
      stages.forEach(stg => {
        stg.classList.remove('dimmed', 'spotlight');
        stg.classList.add('active');
        stg.style.opacity = '1';
      });
      if (progressBar) progressBar.style.width = '100%';
    } else {
      const stepNum = parseInt(step, 10);
      stages.forEach((stg, idx) => {
        const sNum = idx + 1;
        stg.style.opacity = '1';
        if (sNum === stepNum) {
          stg.classList.remove('dimmed');
          stg.classList.add('spotlight', 'active');
        } else {
          stg.classList.remove('spotlight');
          stg.classList.add('dimmed');
        }
      });
      if (progressBar) {
        if (stepNum === 1) progressBar.style.width = '33%';
        else if (stepNum === 2) progressBar.style.width = '66%';
        else if (stepNum === 3) progressBar.style.width = '100%';
      }
    }
  };

  window.animateRoadmapSequence = function() {
    isRoadmapAnimating = true;
    const stages = [
      document.getElementById('stage-1'),
      document.getElementById('stage-2'),
      document.getElementById('stage-3')
    ];
    const progressBar = document.getElementById('roadmapAxisProgress');

    // Ensure all stages are visible
    stages.forEach(s => {
      if (s) {
        s.classList.remove('animating', 'spotlight', 'dimmed');
        s.classList.add('active');
        s.style.opacity = '1';
      }
    });

    if (progressBar) progressBar.style.width = '0%';

    // Sequential Step 1: Schooling
    setTimeout(() => {
      if (stages[0]) {
        stages[0].classList.add('animating');
        playSubtleClick(480);
      }
      if (progressBar) progressBar.style.width = '33%';
    }, 150);

    // Sequential Step 2: Intermediate
    setTimeout(() => {
      if (stages[1]) {
        stages[1].classList.add('animating');
        playSubtleClick(560);
      }
      if (progressBar) progressBar.style.width = '66%';
    }, 850);

    // Sequential Step 3: Engineering
    setTimeout(() => {
      if (stages[2]) {
        stages[2].classList.add('animating');
        playSubtleClick(640);
      }
      if (progressBar) progressBar.style.width = '100%';
      
      // Complete state: All active
      setTimeout(() => {
        isRoadmapAnimating = false;
        selectRoadmapStep('all');
      }, 500);
    }, 1550);
  };

  // Expose to window for inline onclick handlers
  window.goToSlide = goToSlide;

  // Hook up next/previous buttons
  document.querySelectorAll('.prev-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      goToSlide(currentSlideIndex - 1);
    });
  });

  document.querySelectorAll('.next-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      goToSlide(currentSlideIndex + 1);
    });
  });

  // Hook up top nav slide links
  navSlideLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const idx = parseInt(link.getAttribute('data-slide'), 10);
      goToSlide(idx);
    });
  });

  // Brand Logo Click: return to slide 0
  const brandLogo = document.getElementById('brandLogo');
  if (brandLogo) {
    brandLogo.addEventListener('click', (e) => {
      e.preventDefault();
      goToSlide(0);
    });
  }

  // Keyboard navigation: Left/Right arrows, Esc
  window.addEventListener('keydown', (e) => {
    if (projectModalBackdrop.classList.contains('open') || 
        resumeModalBackdrop.classList.contains('open')) {
      if (e.key === 'Escape') {
        closeAllModals();
      }
      return;
    }

    if (e.key === 'ArrowRight' || e.key === 'PageDown') {
      goToSlide(currentSlideIndex + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      goToSlide(currentSlideIndex - 1);
    }
  });

  // --- Project Modal Details Data ---
  const projectDetails = {
    petAdoption: {
      title: 'Pet Adoption Management System',
      subtitle: 'Relational Database Architecture & Workflow System (04/2025 – 06/2025)',
      tags: ['SQL', 'MySQL', 'DBMS', 'Relational Database Design', 'CRUD Operations'],
      repoUrl: 'https://github.com/Hazibee',
      summary: 'Architected a structured relational database schema in SQL and MySQL to manage comprehensive pet profiles, medical histories, adopter verification records, and adoption status workflows.',
      architecture: [
        'Designed normalized relational tables connecting pet profiles, medical records, and adopter verification workflows with full CRUD support.',
        'Enforced referential integrity across foreign-key relationships to keep shelter and adoption records consistent.',
        'Optimized SQL indexing and relational queries to improve record lookup speed and retrieval efficiency.'
      ],
      metricsLabel: 'Key Highlights',
      metrics: 'Full CRUD lifecycle support, normalized DBMS schema, enforced referential integrity, and indexed SQL retrieval.'
    },
    hostelManagement: {
      title: 'Hostel Management System',
      subtitle: 'Digital Student Records & Operations System (04/2026 – 06/2026)',
      tags: ['Student Records', 'Database Management', 'Workflow Digitization'],
      repoUrl: 'https://github.com/Hazibee',
      summary: 'Created a digital hostel management system to store student data centrally, replace manual paper-based processes, minimize errors and data loss, and provide fast, secure access to records.',
      architecture: [
        'Replaced time-consuming manual hostel record-keeping with structured digital data storage.',
        'Simplified lookup and access to student details while reducing manual entry mistakes and data loss.',
        'Digitized core hostel management operations for reliable day-to-day administration.'
      ],
      metricsLabel: 'Key Highlights',
      metrics: 'Successfully digitized manual hostel operations into a centralized, easier-to-access digital system.'
    },
    privacyGuard: {
      title: 'PrivacyGuard AI',
      subtitle: 'PII Detection & Data Sanitization Firewall — Hackathon Finalist (12/2026)',
      tags: ['Python', 'Streamlit', 'PII Detection', 'Data Sanitization'],
      repoUrl: 'https://github.com/Hazibee/PrivacyGuard-AI-',
      summary: 'Built with a team at the Detect Sensitive Information Hackathon: an autonomous firewall that detects sensitive Personal Identifiable Information (PII) and sanitizes it safely.',
      architecture: [
        'Automated PII scanning pipeline to detect sensitive personal information before exposure.',
        'Sanitization logic to mask or redact detected sensitive fields consistently.',
        'Built and styled the interactive Streamlit frontend interface for testing and live demonstration.'
      ],
      metricsLabel: 'Hackathon Outcome',
      metrics: 'Finalist — Detect Sensitive Information Hackathon (12/2026).'
    },
    aeroGuard: {
      title: 'AeroGuard AI',
      subtitle: 'Detection & Mission Reliability Enhancement — Digital Twin Prototype (11/2026)',
      tags: ['Python', 'Digital Twin', 'Health Monitoring', 'Reliability'],
      repoUrl: 'https://github.com/Hazibee/AeroGuard-AI',
      summary: 'Developed a software-based digital twin prototype focused on aero piston monitoring, fault detection, and mission reliability enhancement.',
      architecture: [
        'Software-based digital twin workflow modeling aero piston operating behavior and reliability parameters.',
        'Focused on structured fault detection logic and dependable prototype behavior.',
        'Built and demonstrated during the Detection and Mission Reliability Enhancement Hackathon.'
      ],
      metricsLabel: 'Hackathon Outcome',
      metrics: 'Participant — Detection and Mission Reliability Enhancement Hackathon (11/2026).'
    }
  };

  // --- Verified Certificates Data ---
  const certificateDetails = {
    redhat: {
      title: 'Python Programming with Red Hat',
      badge: 'Official Red Hat Credential &bull; AD141 (Ver. 9.0)',
      award: 'Certificate of Attendance',
      organization: 'Red Hat, Inc. &bull; Global Learning Services',
      recipient: 'Shaik Hazibee',
      date: 'September 08, 2025',
      credits: '32 Credit Hours',
      image: 'cert_redhat.png',
      tags: ['Python 3', 'Red Hat Enterprise', 'Automation', 'Scripting', 'Data Structures', 'AD141 - RHA'],
      summary: 'Successfully completed the specialized Red Hat Academy Python curriculum (AD141 - RHA - Ver. 9.0). Acquired advanced competencies in modular Python architecture, standard library packages, object-oriented software engineering, file handling, exception processing, and enterprise scripting workflows.',
      verification: 'https://www.credly.com/badges/08ada607-e94c-4017-a18f-a4ee0fefba04'
    },
    cisco: {
      title: 'C Essentials 1 Certification',
      badge: 'Cisco Networking Academy &bull; OpenEDG C++ Institute',
      award: 'Certificate of Course Completion',
      organization: 'Cisco Networking Academy &bull; Nagarjuna College of Engineering and Technology',
      recipient: 'Shaik Hazibee (NCET)',
      instructor: 'Bhargava R (NCET Instructor)',
      date: 'September 04, 2025',
      credits: 'Systems Programming & Algorithms',
      image: 'cert_cisco.jpg',
      tags: ['C Language', 'Memory Management', 'Pointers', 'Data Structures', 'Algorithmic Problem Solving'],
      summary: 'Awarded for successfully completing the C Essentials 1 curriculum offered by Nagarjuna College of Engineering and Technology through the Cisco Networking Academy program. Covered foundational syntax, memory manipulation, pointer arithmetic, control structures, and efficient low-level systems programming.',
      verification: 'Offered by Nagarjuna College of Engineering & Technology through Cisco Networking Academy'
    },
    oracle: {
      title: 'Applied Database Systems 23ai',
      badge: 'Oracle Academy &bull; NCET',
      award: 'Award of Completion',
      organization: 'Oracle Academy &bull; Nagarjuna College of Engineering and Technology',
      recipient: 'Shaik Hazibee',
      instructor: 'Naveen Kumar Balupala (Oracle Academy Instructor)',
      date: 'December 12, 2025',
      credits: 'Enterprise Database Systems & AI',
      image: 'cert_oracle.jpg',
      tags: ['Oracle 23ai', 'SQL & Relational DBs', 'Database Modeling', 'Schema Normalization', 'AI Vector Search'],
      summary: 'Presented for satisfactory completion of all coursework in Applied Database Systems 23ai (English). Demonstrated comprehensive mastery in enterprise relational database design, complex SQL querying, normalization, transaction integrity, database security, and next-generation Oracle 23ai database features.',
      verification: 'Verified through Oracle Academy Instructor Naveen Kumar Balupala'
    },
    vibexathon: {
      title: 'VibeXathon 1.0 State Hackathon',
      badge: '24-Hour State Level Hackathon &bull; NCET',
      award: 'Certificate of Appreciation',
      organization: 'Department of CSE - Data Science &bull; Nagarjuna College of Engineering and Technology',
      recipient: 'Shaik Hazibee',
      instructor: 'HOD CSE-Data Science & Principal NCET',
      date: 'March 16–17, 2026',
      credits: 'Technical Hackathon Leadership & Volunteering',
      image: 'cert_vibexathon.jpg',
      tags: ['State Hackathon', 'Technical Volunteering', 'NCET Data Science', 'Leadership', 'Event Coordination'],
      summary: 'Awarded in recognition of exceptional service, leadership, and technical volunteering at VibeXathon 1.0, an intensive 24-Hour State Level Hackathon held on 16–17 March 2026 at Nagarjuna College of Engineering and Technology, Bengaluru. Contributed to event coordination, participant technical facilitation, and organizing logistics.',
      verification: 'Endorsed by HOD CSE-Data Science and Principal, NCET Bengaluru'
    }
  };

  window.openCertificateModal = function(certId) {
    const data = certificateDetails[certId];
    if (!data) return;

    const content = document.getElementById('projectModalContent');
    content.innerHTML = `
      <div style="margin-bottom: 1.2rem;">
        <span style="font-family: var(--font-mono); font-size: 0.74rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em;">
          ${data.badge}
        </span>
        <h3 style="font-family: var(--font-editorial); font-size: 1.85rem; font-weight: 800; margin-top: 0.35rem; letter-spacing: -0.02em;">
          ${data.title}
        </h3>
        <p style="font-size: 0.92rem; color: var(--text-secondary); margin-top: 0.25rem;">
          ${data.award} &bull; ${data.organization}
        </p>
      </div>

      <div class="modal-cert-preview">
        <a href="${data.image}" target="_blank" rel="noopener" title="Click to view full certificate">
          <img src="${data.image}" alt="${data.title}" class="modal-cert-img">
        </a>
      </div>

      <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 1.3rem;">
        ${data.tags.map(t => `<span class="skill-pill" style="font-size: 0.78rem; padding: 4px 10px;">${t}</span>`).join('')}
      </div>

      <div class="modal-cert-meta-grid">
        <div class="modal-cert-meta-item">
          <strong>Recipient</strong>
          <span>${data.recipient}</span>
        </div>
        <div class="modal-cert-meta-item">
          <strong>Date Awarded</strong>
          <span>${data.date}</span>
        </div>
        <div class="modal-cert-meta-item">
          <strong>Credential Scope</strong>
          <span>${data.credits}</span>
        </div>
        <div class="modal-cert-meta-item">
          <strong>Issuing Authority</strong>
          <span>${data.instructor || data.organization.split('&bull;')[0]}</span>
        </div>
      </div>

      <div style="font-size: 0.92rem; line-height: 1.68; color: var(--text-secondary); margin-bottom: 1.6rem;">
        <strong style="color: var(--text-primary); display: block; margin-bottom: 0.4rem;">Credential Overview:</strong>
        ${data.summary}
      </div>

      <div style="display: flex; gap: 1rem; align-items: center; flex-wrap: wrap;">
        <a href="${data.image}" target="_blank" rel="noopener" class="submit-btn" style="text-decoration: none; padding: 10px 22px;">
          <span>View High-Res Certificate</span>
          <span>&rarr;</span>
        </a>
        <a href="certifications.html" class="btn-pill-link" style="text-decoration: none;">
          <span>Explore 3D Deck</span>
          <span>&rarr;</span>
        </a>
        ${data.verification && data.verification.startsWith('http') ? `
          <a href="${data.verification}" target="_blank" rel="noopener" class="btn-pill-link">Verify Credly Badge</a>
        ` : ''}
        <button class="btn-text-link" onclick="closeProjectModal()">Close</button>
      </div>
    `;

    projectModalBackdrop.classList.add('open');
    projectModalBackdrop.setAttribute('aria-hidden', 'false');
    playSubtleClick(500);
  };

  window.openProjectModal = function(projectId) {
    const data = projectDetails[projectId];
    if (!data) return;

    const content = document.getElementById('projectModalContent');
    content.innerHTML = `
      <div style="margin-bottom: 1.5rem;">
        <span style="font-family: var(--font-mono); font-size: 0.75rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">Technical Case Study</span>
        <h3 style="font-family: var(--font-editorial); font-size: 2rem; font-weight: 800; margin-top: 0.4rem; letter-spacing: -0.02em;">${data.title}</h3>
        <p style="font-size: 0.95rem; color: var(--text-secondary); margin-top: 0.3rem;">${data.subtitle}</p>
      </div>

      <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 1.6rem;">
        ${data.tags.map(t => `<span class="skill-pill" style="font-size: 0.78rem; padding: 4px 10px;">${t}</span>`).join('')}
      </div>

      <div style="font-size: 0.92rem; line-height: 1.7; color: var(--text-secondary); margin-bottom: 1.5rem;">
        <strong style="color: var(--text-primary); display: block; margin-bottom: 0.4rem;">Executive Overview:</strong>
        ${data.summary}
      </div>

      <div style="margin-bottom: 1.5rem;">
        <strong style="color: var(--text-primary); font-size: 0.92rem; display: block; margin-bottom: 0.6rem;">System Highlights & Architecture:</strong>
        <ul style="list-style: none; padding-left: 0; display: flex; flex-direction: column; gap: 0.6rem;">
          ${data.architecture.map(a => `<li style="position: relative; padding-left: 1.2rem; font-size: 0.88rem; line-height: 1.6; color: var(--text-secondary);"><span style="position: absolute; left: 0; color: var(--text-muted);">&bull;</span>${a}</li>`).join('')}
        </ul>
      </div>

      <div style="background: var(--bg-elevated); padding: 1rem 1.4rem; border-radius: 10px; font-size: 0.85rem; color: var(--text-primary); margin-bottom: 1.8rem;">
        <strong>${data.metricsLabel || 'Project Highlights'}:</strong> ${data.metrics}
      </div>

      <div style="display: flex; gap: 1rem; align-items: center;">
        <a href="${data.repoUrl || 'https://github.com/Hazibee'}" target="_blank" rel="noopener noreferrer" class="submit-btn" style="text-decoration: none; padding: 10px 22px;">
          <span>Explore Repository</span>
          <span>&rarr;</span>
        </a>
        <button class="btn-text-link" onclick="closeProjectModal()">Close</button>
      </div>
    `;

    projectModalBackdrop.classList.add('open');
    projectModalBackdrop.setAttribute('aria-hidden', 'false');
    playSubtleClick(500);
  };

  window.closeProjectModal = function() {
    projectModalBackdrop.classList.remove('open');
    projectModalBackdrop.setAttribute('aria-hidden', 'true');
  };

  projectModalBackdrop.addEventListener('click', (e) => {
    if (e.target === projectModalBackdrop) {
      window.closeProjectModal();
    }
  });

  // --- Resume Modal ---
  window.openResumeModal = function() {
    resumeModalBackdrop.classList.add('open');
    resumeModalBackdrop.setAttribute('aria-hidden', 'false');
    playSubtleClick(500);
  };

  window.closeResumeModal = function() {
    resumeModalBackdrop.classList.remove('open');
    resumeModalBackdrop.setAttribute('aria-hidden', 'true');
  };

  resumeModalBackdrop.addEventListener('click', (e) => {
    if (e.target === resumeModalBackdrop) {
      window.closeResumeModal();
    }
  });

  function closeAllModals() {
    window.closeProjectModal();
    window.closeResumeModal();
  }

  // --- Resume CTA Buttons Sound Feedback (Non-blocking) ---
  const viewResumeBtn = document.getElementById('viewResumeBtn');
  const downloadResumeBtn = document.getElementById('downloadResumeBtn');
  if (viewResumeBtn) {
    viewResumeBtn.addEventListener('click', () => playSubtleClick(560));
  }
  if (downloadResumeBtn) {
    downloadResumeBtn.addEventListener('click', () => playSubtleClick(640));
  }

  // --- Copy Email Button ---
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', () => {
      const email = 'hazibee.shaik@email.com';
      navigator.clipboard.writeText(email).then(() => {
        const origText = copyEmailBtn.innerHTML;
        copyEmailBtn.innerHTML = `
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#10b981" stroke-width="2.5">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
          <span style="color: #10b981; font-weight: 600;">Copied to clipboard!</span>
        `;
        playSubtleClick(700);
        setTimeout(() => {
          copyEmailBtn.innerHTML = origText;
        }, 2500);
      });
    });
  }

  // --- Contact Form Submission ---
  window.handleFormSubmit = function(e) {
    e.preventDefault();
    const btn = document.getElementById('submitBtn');
    const feedback = document.getElementById('formFeedback');
    const senderName = document.getElementById('senderName').value;
    
    btn.disabled = true;
    btn.style.opacity = '0.6';
    feedback.innerHTML = `<span style="color: var(--text-muted);">Transmitting message...</span>`;

    setTimeout(() => {
      btn.disabled = false;
      btn.style.opacity = '1';
      feedback.innerHTML = `
        <span style="color: #10b981; font-weight: 600;">
          Thank you, ${senderName}! Your message has been received. Shaik will connect with you shortly.
        </span>
      `;
      document.getElementById('contactForm').reset();
      playSubtleClick(800);
      setTimeout(() => {
        feedback.innerHTML = '';
      }, 6000);
    }, 900);
  };
});
