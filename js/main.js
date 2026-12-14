(() => {
  'use strict';

  // Read embedded JSON data safely
  let kombeeData = {};
  try {
    const dataEl = document.getElementById('kombee-data');
    if (dataEl) kombeeData = JSON.parse(dataEl.textContent || '{}');
  } catch (e) {
    console.warn('Could not parse kombee-data:', e);
  }

  /* -------------------------------------------------------------
   * 1. Desktop Magic Cursor (mirrors Kombee layout.js)
   * ----------------------------------------------------------- */
  if (window.matchMedia('(min-width: 992px)').matches) {
    const cursorSelector = 'a, button, [data-testid="cta-button"], input[type="submit"], input[type="button"], label[role="button"]';
    const cursor = document.createElement('div');
    cursor.className = 'magic-cursor';
    document.body.appendChild(cursor);

    document.addEventListener('mousemove', (e) => {
      cursor.style.transform = `translate(${e.clientX - 5}px, ${e.clientY - 5}px)`;
      cursor.style.visibility = 'inherit';
    });
    document.addEventListener('mouseover', (e) => {
      if (e.target instanceof Element && e.target.closest(cursorSelector)) {
        cursor.classList.add('cursor-grow');
      }
    });
    document.addEventListener('mouseout', (e) => {
      if (!(e.target instanceof Element)) return;
      const match = e.target.closest(cursorSelector);
      if (!match || !(e.relatedTarget instanceof Element) || !match.contains(e.relatedTarget)) {
        cursor.classList.remove('cursor-grow');
      }
    });
  }

  /* -------------------------------------------------------------
   * 2. Desktop Mega Menus (Services, Products, Hire, Industries, About, Insights)
   * ----------------------------------------------------------- */
  const megaTriggers = Array.from(document.querySelectorAll('[data-mega-trigger]'));
  const megaPanels = Array.from(document.querySelectorAll('[data-mega-panel]'));
  let activeMenuName = null;
  let closeTimer = null;

  function closeAllMenus() {
    activeMenuName = null;
    megaTriggers.forEach((btn) => {
      btn.classList.remove('is-active');
      btn.setAttribute('aria-expanded', 'false');
    });
    megaPanels.forEach((panel) => {
      panel.classList.remove('is-open');
      panel.setAttribute('aria-hidden', 'true');
    });
  }

  function openMenu(name) {
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
    if (activeMenuName === name) return;
    closeAllMenus();
    activeMenuName = name;
    const btn = document.querySelector(`[data-mega-trigger="${name}"]`);
    const panel = document.querySelector(`[data-mega-panel="${name}"]`);
    if (btn) {
      btn.classList.add('is-active');
      btn.setAttribute('aria-expanded', 'true');
    }
    if (panel) {
      panel.classList.add('is-open');
      panel.setAttribute('aria-hidden', 'false');
    }
  }

  megaTriggers.forEach((btn) => {
    const name = btn.getAttribute('data-mega-trigger');
    const wrapper = btn.closest('.flex.flex-col.relative') || btn.parentElement.parentElement;

    if (wrapper) {
      wrapper.addEventListener('mouseenter', () => openMenu(name));
      wrapper.addEventListener('mouseleave', () => {
        closeTimer = setTimeout(() => {
          if (activeMenuName === name) closeAllMenus();
        }, 120);
      });
    }

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (activeMenuName === name) {
        closeAllMenus();
      } else {
        openMenu(name);
      }
    });
  });

  document.addEventListener('click', (e) => {
    if (!(e.target instanceof Element) || !e.target.closest('header')) {
      closeAllMenus();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllMenus();
      closeMobileSidebar();
    }
  });

  const menuParam = new URLSearchParams(window.location.search).get('menu');
  if (menuParam) {
    const match = megaTriggers.find(b => (b.getAttribute('data-mega-trigger') || '').toLowerCase() === menuParam.toLowerCase());
    if (match) openMenu(match.getAttribute('data-mega-trigger'));
  }

  const scrollParam = new URLSearchParams(window.location.search).get('scroll');
  if (scrollParam) {
    const target = document.getElementById(scrollParam);
    if (target) {
      target.scrollIntoView({ behavior: 'instant', block: 'start' });
      document.querySelectorAll('[data-reveal]').forEach(el => el.classList.add('is-revealed'));
    }
  }

  // Services mega-menu left category switcher
  const servicesPanel = document.querySelector('[data-mega-panel="Services"]');
  if (servicesPanel) {
    const catLinks = Array.from(servicesPanel.querySelectorAll('.w-full.flex.flex-col.gap-2 > a'));
    const cardPanelsContainer = servicesPanel.querySelector('.w-full.h-full.overflow-x-auto');
    const cardPanels = cardPanelsContainer ? Array.from(cardPanelsContainer.children) : [];

    function activateServiceCategory(index) {
      catLinks.forEach((a, i) => {
        a.classList.add('service-cat-pill');
        if (i === index) {
          a.classList.add('is-active');
          a.style.backgroundColor = 'rgba(207, 0, 255, 1)';
          a.style.color = 'rgba(251, 242, 235, 1)';
        } else {
          a.classList.remove('is-active');
          a.style.backgroundColor = '';
        }
      });
      cardPanels.forEach((p, i) => {
        if (i === index) {
          p.className = 'h-full';
        } else {
          p.className = 'hidden';
        }
      });
    }

    catLinks.forEach((a, idx) => {
      a.classList.add('service-cat-pill');
      if (idx === 0) a.classList.add('is-active');
      a.addEventListener('mouseenter', () => activateServiceCategory(idx));
      a.addEventListener('focus', () => activateServiceCategory(idx));
    });
  }

  // Products mega-menu interactive selector (matches video split UI)
  const productsSplit = document.getElementById('products-mega-split');
  if (productsSplit) {
    const productCatalog = {
      sqalible: {
        img1: 'assets/products/squalible-1.webp',
        img2: 'assets/products/squalible-2.webp',
        contain1: false,
        contain2: false,
        desc: 'Screen candidates, run structured AI video interviews, and manage hiring, onboarding and HR operations from one workspace.',
        url: 'https://squalible-web.vercel.app/'
      },
      deskmerit: {
        img1: 'assets/products/deskmerit.webp',
        img2: 'assets/products/deskmerit-2.webp',
        contain1: true,
        contain2: false,
        desc: 'Track work hours automatically, see how time is spent across projects, and get accurate productivity data without manual effort.',
        url: 'https://deskmerit-d2xx.vercel.app/'
      },
      setbenchmark: {
        img1: 'assets/products/setbenchmark.webp',
        img2: 'assets/products/setbenchmark-2.webp',
        contain1: false,
        contain2: false,
        desc: 'Evaluate engineering candidates with real-world coding assessments, AI fluency benchmarks, and automated scoring.',
        url: 'https://setbenchmark-platform.vercel.app/'
      }
    };

    const selectorCards = Array.from(productsSplit.querySelectorAll('.product-selector-card'));
    const screenBox1 = document.getElementById('product-screen-box-1');
    const screenBox2 = document.getElementById('product-screen-box-2');
    const screenImg1 = document.getElementById('product-screen-img-1');
    const screenImg2 = document.getElementById('product-screen-img-2');
    const previewDesc = document.getElementById('product-preview-desc');
    const previewCta = document.getElementById('product-preview-cta');

    function activateProduct(key) {
      const info = productCatalog[key];
      if (!info) return;
      selectorCards.forEach((c) => {
        c.classList.toggle('is-active', c.getAttribute('data-product-key') === key);
      });
      if (screenImg1) screenImg1.src = info.img1;
      if (screenImg2) screenImg2.src = info.img2;
      if (screenBox1) screenBox1.classList.toggle('is-contain', !!info.contain1);
      if (screenBox2) screenBox2.classList.toggle('is-contain', !!info.contain2);
      if (previewDesc) previewDesc.textContent = info.desc;
      if (previewCta) previewCta.href = info.url;
    }

    selectorCards.forEach((card) => {
      const key = card.getAttribute('data-product-key');
      card.addEventListener('mouseenter', () => activateProduct(key));
      card.addEventListener('focus', () => activateProduct(key));
    });
  }

  /* -------------------------------------------------------------
   * 3. Mobile Navigation Drawer
   * ----------------------------------------------------------- */
  const hamburgerBtn = document.querySelector('[data-testid="hamburger-menu"]');
  const mobileSidebar = document.getElementById('mobile-sidebar');
  const closeSidebarBtn = document.getElementById('close-mobile-sidebar');

  function openMobileSidebar() {
    if (!mobileSidebar) return;
    mobileSidebar.classList.remove('-translate-x-full');
    mobileSidebar.classList.add('translate-x-0');
    document.body.style.overflow = 'hidden';
  }

  function closeMobileSidebar() {
    if (!mobileSidebar) return;
    mobileSidebar.classList.remove('translate-x-0');
    mobileSidebar.classList.add('-translate-x-full');
    document.body.style.overflow = '';
  }

  if (hamburgerBtn) hamburgerBtn.addEventListener('click', openMobileSidebar);
  if (closeSidebarBtn) closeSidebarBtn.addEventListener('click', closeMobileSidebar);

  document.querySelectorAll('.mobile-acc-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-mobile-acc');
      const panel = document.querySelector(`[data-mobile-panel="${key}"]`);
      if (!panel) return;
      const isHidden = panel.classList.contains('hidden');
      panel.classList.toggle('hidden', !isHidden);
      panel.classList.toggle('flex', isHidden);
      const svg = btn.querySelector('svg');
      if (svg) svg.style.transform = isHidden ? 'rotate(180deg)' : '';
    });
  });

  /* -------------------------------------------------------------
   * 4. Scroll-Reveal for SSR Framer Motion Elements
   * ----------------------------------------------------------- */
  const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));
  if ('IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.02, rootMargin: '120px 0px 120px 0px' });

    revealEls.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight + 60) {
        el.classList.add('is-revealed');
      } else {
        revealObs.observe(el);
      }
    });
  } else {
    revealEls.forEach((el) => el.classList.add('is-revealed'));
  }

  /* -------------------------------------------------------------
   * 5. Stats Count-Up Animation (#client-stats-section-3)
   * ----------------------------------------------------------- */
  const statsSection = document.getElementById('client-stats-section-3');
  const statEls = Array.from(document.querySelectorAll('.stat-count'));
  let statsAnimated = false;

  function runStatsAnimation() {
    if (statsAnimated || statEls.length === 0) return;
    statsAnimated = true;
    const duration = 1100;
    const start = performance.now();

    function tick(now) {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      statEls.forEach((el) => {
        const targetStr = el.getAttribute('data-target') || '0';
        const target = parseFloat(targetStr);
        const isFloat = targetStr.includes('.');
        const val = target * eased;
        el.textContent = isFloat ? val.toFixed(1) : Math.round(val).toString();
      });
      if (p < 1) requestAnimationFrame(tick);
      else {
        statEls.forEach((el) => {
          el.textContent = el.getAttribute('data-target') || el.textContent;
        });
      }
    }
    requestAnimationFrame(tick);
  }

  if (statsSection && 'IntersectionObserver' in window) {
    const statsObs = new IntersectionObserver((entries) => {
      if (entries.some(e => e.isIntersecting)) {
        runStatsAnimation();
        statsObs.disconnect();
      }
    }, { threshold: 0.2 });
    statsObs.observe(statsSection);
  } else {
    runStatsAnimation();
  }

  /* -------------------------------------------------------------
   * 6. Case Studies Carousel (#case-studies-track)
   * ----------------------------------------------------------- */
  const csTrack = document.getElementById('case-studies-track');
  const prevCsBtn = document.querySelector('[aria-label="Previous Case Study"]');
  const nextCsBtn = document.querySelector('[aria-label="Next Case Study"]');

  if (csTrack) {
    const getStep = () => {
      const firstCard = csTrack.firstElementChild;
      return firstCard ? firstCard.getBoundingClientRect().width + 24 : 460;
    };

    const slideNext = () => {
      if (csTrack.scrollLeft + csTrack.clientWidth >= csTrack.scrollWidth - 10) {
        csTrack.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        csTrack.scrollBy({ left: getStep(), behavior: 'smooth' });
      }
    };

    const slidePrev = () => {
      if (csTrack.scrollLeft <= 10) {
        csTrack.scrollTo({ left: csTrack.scrollWidth, behavior: 'smooth' });
      } else {
        csTrack.scrollBy({ left: -getStep(), behavior: 'smooth' });
      }
    };

    if (nextCsBtn) nextCsBtn.addEventListener('click', slideNext);
    if (prevCsBtn) prevCsBtn.addEventListener('click', slidePrev);

    let csTimer = setInterval(slideNext, 4500);
    csTrack.addEventListener('mouseenter', () => clearInterval(csTimer));
    csTrack.addEventListener('mouseleave', () => {
      clearInterval(csTimer);
      csTimer = setInterval(slideNext, 4500);
    });
  }

  /* -------------------------------------------------------------
   * 7. AI Service Selector (#ai-service-selector-7)
   * ----------------------------------------------------------- */
  const aiRoot = document.getElementById('ai-service-selector-7');
  const aiTagsContainer = document.getElementById('ai-tags-container');
  const aiStepHeading = document.getElementById('ai-step-heading');
  const aiIllustration = document.getElementById('ai-step-illustration');
  const aiQuizWrap = document.getElementById('ai-selector-quiz');
  const aiResultsWrap = document.getElementById('ai-selector-results');
  const aiResultsGrid = document.getElementById('ai-results-grid');
  const aiResultsSummary = document.getElementById('ai-results-summary');
  const aiResetBtn = document.getElementById('ai-selector-reset');

  if (aiRoot && aiTagsContainer && aiStepHeading) {
    let step = 1;
    let expanded = false;
    let selectedIndustry = null;
    let selectedNeed = null;

    const q1Tags = kombeeData.q1Tags || [];
    const q2Tags = kombeeData.q2Tags || [];

    const serviceCatalog = {
      'Artificial Intelligence': {
        tag: '#FutureReadyAI',
        title: 'AI/ML Strategy & Consulting',
        desc: 'Discover where AI and custom machine learning models can create measurable business impact.',
        url: 'https://www.kombee.com/services/ai-and-ml-development'
      },
      'Mobile Application Development': {
        tag: '#MobileFirst',
        title: 'Mobile App Development',
        desc: 'Native iOS, Android, and Flutter apps engineered for high performance and scale.',
        url: 'https://www.kombee.com/services/mobile-app-development'
      },
      'Web Development': {
        tag: '#SmartWebApps',
        title: 'Web Application Services',
        desc: 'Design, build, and scale modern full-stack web platforms tailored to your goals.',
        url: 'https://www.kombee.com/services/web-app-development'
      },
      'Headless CMS': {
        tag: '#DeveloperFirst',
        title: 'Headless CMS Architecture',
        desc: 'Contentstack, Sanity, Strapi, and Contentful implementations built for omnichannel speed.',
        url: 'https://www.kombee.com/services/headless-cms'
      },
      'E-Commerce': {
        tag: '#NextGenCommerce',
        title: 'Headless Commerce Solutions',
        desc: 'Shopify, BigCommerce, Commercetools, and Saleor storefronts built to convert.',
        url: 'https://www.kombee.com/services/headless-ecommerce'
      },
      'Ecommerce': {
        tag: '#NextGenCommerce',
        title: 'Ecommerce Website Development',
        desc: 'High-conversion digital commerce experiences integrated seamlessly with your ERP.',
        url: 'https://www.kombee.com/services/websites/ecommerce-website-development'
      },
      'Cloud Computing': {
        tag: '#SecureCloud',
        title: 'Enterprise Cloud Solutions',
        desc: 'Migrate, modernize, and manage resilient cloud infrastructure with zero downtime.',
        url: 'https://www.kombee.com/services/cloud-solutions-for-enterprises'
      },
      'CRM integration': {
        tag: '#MarketLeader',
        title: 'CRM & Salesforce Solutions',
        desc: 'Unify customer pipelines and enterprise automation across Salesforce and Dynamics 365.',
        url: 'https://www.kombee.com/services/crm-solutions'
      },
      'Digital Transformation': {
        tag: '#FutureProof',
        title: 'Digital Transformation',
        desc: 'Upgrade legacy architectures into agile, cloud-native enterprise platforms.',
        url: 'https://www.kombee.com/services/digital-transformations'
      },
      'Quality Assurance': {
        tag: '#CrashFreeExperience',
        title: 'Quality Assurance & Testing',
        desc: 'End-to-end automated and manual QA for bug-free web and mobile releases.',
        url: 'https://www.kombee.com/services/web-app-development/website-quality-assurance'
      },
      'Digital Marketing': {
        tag: '#MultiChannelMarketing',
        title: 'Integrated Marketing Strategy',
        desc: 'Brand consultation, inbound, and performance campaigns built for measurable growth.',
        url: 'https://www.kombee.com/services/marketing'
      }
    };

    function getRecommendations(industryLabel, needLabel) {
      const primary = serviceCatalog[needLabel] || {
        tag: '#TailoredSolution',
        title: needLabel + ' Solutions',
        desc: `Custom ${needLabel.toLowerCase()} engineering tailored for ${industryLabel} organizations.`,
        url: 'https://www.kombee.com/services/enterprise'
      };
      return [
        primary,
        {
          tag: '#FutureReadyAI',
          title: 'AI / ML Integration',
          desc: `Accelerate ${industryLabel} workflows with embedded AI automation and predictive insights.`,
          url: 'https://www.kombee.com/services/ai-and-ml-development'
        },
        {
          tag: '#EmbeddedEngineers',
          title: 'Forward Deployed Engineering',
          desc: `Embed senior Kombee engineers directly into your ${industryLabel} product team.`,
          url: 'https://www.kombee.com/services/forward-deployed-engineering-services'
        }
      ];
    }

    function renderStep() {
      const tags = step === 1 ? q1Tags : q2Tags;
      const visible = expanded ? tags : tags.slice(0, 12);
      aiStepHeading.innerHTML = step === 1
        ? 'What is your industry? <span class="text-gray-400">Question 1 of 2</span>'
        : 'What is your business need? <span class="text-gray-400">Question 2 of 2</span>';

      if (aiIllustration) {
        const nextSrc = step === 1 ? kombeeData.q1Img : kombeeData.q2Img;
        if (nextSrc) aiIllustration.src = nextSrc;
      }

      aiTagsContainer.innerHTML = '';
      visible.forEach((tag) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ai-tag-btn px-8 py-3 rounded-full border-2 border-[#787878] text-sm font-neulis-neue-regular transition-all duration-200 outline-none cursor-pointer hover:bg-[#cf00ff] hover:border-[#cf00ff] hover:text-white';
        btn.style.backgroundColor = '#111723';
        btn.style.color = '#d0a1ff';
        btn.textContent = tag.label;
        btn.addEventListener('click', () => {
          if (step === 1) {
            selectedIndustry = tag;
            step = 2;
            expanded = false;
            renderStep();
          } else {
            selectedNeed = tag;
            showResults();
          }
        });
        aiTagsContainer.appendChild(btn);
      });

      if (tags.length > 12) {
        const toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = 'px-8 py-3 rounded-full border-2 border-[#787878] text-sm font-neulis-neue-regular transition-all duration-200 outline-none cursor-pointer hover:bg-[#cf00ff] hover:border-[#cf00ff] hover:text-white';
        toggleBtn.style.backgroundColor = '#111723';
        toggleBtn.style.color = '#ffffff';
        toggleBtn.textContent = expanded ? '− Show Less' : '+ View All';
        toggleBtn.addEventListener('click', () => {
          expanded = !expanded;
          renderStep();
        });
        aiTagsContainer.appendChild(toggleBtn);
      }
    }

    function showResults() {
      if (!aiQuizWrap || !aiResultsWrap || !aiResultsGrid) return;
      aiQuizWrap.classList.add('hidden');
      aiResultsWrap.classList.remove('hidden');
      aiResultsWrap.classList.add('flex');

      const indName = selectedIndustry ? selectedIndustry.label : 'Enterprise';
      const needName = selectedNeed ? selectedNeed.label : 'Digital Transformation';
      if (aiResultsSummary) {
        aiResultsSummary.textContent = `Tailored Solutions for ${indName} • ${needName}`;
      }

      const recs = getRecommendations(indName, needName);
      aiResultsGrid.innerHTML = recs.map((r) => `
        <a href="${r.url}" target="_blank" rel="noopener noreferrer" class="rounded-2xl p-6 flex flex-col justify-between gap-4 border border-white/10 hover:border-[#CF00FF] transition-all" style="background-color:#0a0f18;color:#ffffff">
          <div class="flex flex-col gap-2">
            <span class="text-xs font-medium" style="color:rgba(207, 0, 255, 1)">${r.tag}</span>
            <h4 class="text-xl font-neulis-neue-semi-bold font-bold">${r.title}</h4>
            <p class="text-sm text-[#B9B9B9] font-Raleway-regular leading-relaxed">${r.desc}</p>
          </div>
          <span class="text-sm font-semibold inline-flex items-center gap-2 text-[#d0a1ff]">Explore Service &rarr;</span>
        </a>
      `).join('');
    }

    if (aiResetBtn) {
      aiResetBtn.addEventListener('click', () => {
        step = 1;
        expanded = false;
        selectedIndustry = null;
        selectedNeed = null;
        aiResultsWrap.classList.add('hidden');
        aiResultsWrap.classList.remove('flex');
        aiQuizWrap.classList.remove('hidden');
        renderStep();
      });
    }

    renderStep();
  }

  /* -------------------------------------------------------------
   * 8. Testimonials Carousel (#testimonials-carousel-section-8)
   * ----------------------------------------------------------- */
  const testimonials = kombeeData.testimonials || [];
  if (testimonials.length > 0) {
    let tIdx = 0;
    const tImg = document.getElementById('testimonial-img');
    const tName = document.getElementById('testimonial-name');
    const tRole = document.getElementById('testimonial-role');
    const tQuote = document.getElementById('testimonial-quote');
    const tStars = document.getElementById('testimonial-stars');
    const tRating = document.getElementById('testimonial-rating');
    const prevTBtn = document.getElementById('prev-testimonial');
    const nextTBtn = document.getElementById('next-testimonial');

    function renderStars(rating) {
      if (!tStars) return;
      const full = Math.floor(rating);
      const half = rating - full >= 0.5 ? 1 : 0;
      let html = '';
      for (let i = 0; i < 5; i++) {
        if (i < full) {
          html += '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>';
        } else if (i === full && half) {
          html += '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" opacity="0.65"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>';
        } else {
          html += '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>';
        }
      }
      tStars.innerHTML = html;
    }

    function renderTestimonial(idx) {
      const item = testimonials[idx];
      if (!item) return;
      if (tImg && item.image) {
        tImg.src = item.image;
        tImg.alt = item.name || 'Client';
      }
      if (tName) tName.textContent = item.name || '';
      if (tRole) tRole.textContent = item.role || '';
      if (tQuote) tQuote.textContent = item.content || '';
      const r = Number(item.rating || 4.5);
      if (tRating) tRating.textContent = `(${r.toFixed(1)})`;
      renderStars(r);
    }

    renderTestimonial(0);

    const nextTestimonial = () => {
      tIdx = (tIdx + 1) % testimonials.length;
      renderTestimonial(tIdx);
    };
    const prevTestimonial = () => {
      tIdx = (tIdx - 1 + testimonials.length) % testimonials.length;
      renderTestimonial(tIdx);
    };

    if (nextTBtn) nextTBtn.addEventListener('click', nextTestimonial);
    if (prevTBtn) prevTBtn.addEventListener('click', prevTestimonial);

    const tCard = document.getElementById('testimonial-card');
    let tTimer = setInterval(nextTestimonial, 5500);
    if (tCard) {
      tCard.addEventListener('mouseenter', () => clearInterval(tTimer));
      tCard.addEventListener('mouseleave', () => {
        clearInterval(tTimer);
        tTimer = setInterval(nextTestimonial, 5500);
      });
    }
  }

  /* -------------------------------------------------------------
   * 9. FAQ Accordion (#expandable-panel-12)
   * ----------------------------------------------------------- */
  document.querySelectorAll('.faq-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      if (!item) return;
      const isOpen = item.classList.contains('is-open');
      // Toggle current item cleanly
      item.classList.toggle('is-open', !isOpen);
      btn.setAttribute('aria-expanded', String(!isOpen));
    });
  });

  /* -------------------------------------------------------------
   * 10. Footer Mobile Accordions
   * ----------------------------------------------------------- */
  document.querySelectorAll('footer button').forEach((btn) => {
    const panel = btn.nextElementSibling;
    if (!panel || !panel.style || panel.style.height !== '0px') return;
    btn.addEventListener('click', () => {
      const isClosed = panel.style.height === '0px';
      panel.style.height = isClosed ? 'auto' : '0px';
      panel.style.opacity = isClosed ? '1' : '0';
      panel.style.transform = isClosed ? 'none' : 'translateY(-2px) translateZ(0)';
      const svg = btn.querySelector('svg');
      if (svg) svg.style.transform = isClosed ? 'rotate(180deg)' : '';
    });
  });
})();
