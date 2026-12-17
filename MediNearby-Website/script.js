/* MediNearby landing page interactions — built by Hitagya Jain */

(function () {
  'use strict';

  var STORAGE_KEY = 'medinearby_waitlist_v1';
  var SUBMIT_DEBOUNCE_MS = 1200;

  var state = {
    selectedPlan: '',
    submissionId: '',
    submittedEmail: '',
    isSubmitting: false,
    lastSubmitTs: 0,
    surveyDone: false
  };

  function generateId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return 'sub_' + Date.now() + '_' + Math.random().toString(36).slice(2, 9);
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
  }

  function saveSubmission(entry) {
    try {
      var existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      var idx = existing.findIndex(function (item) {
        return item.submission_id === entry.submission_id;
      });
      if (idx !== -1) {
        existing[idx] = Object.assign({}, existing[idx], entry);
      } else {
        existing.push(entry);
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
    } catch (_) {
      // Ignore storage errors in private browsing modes
    }
  }

  function updatePlanIndicators() {
    document.querySelectorAll('[data-plan-indicator]').forEach(function (el) {
      var label = el.querySelector('[data-plan-label]');
      if (state.selectedPlan) {
        if (label) label.textContent = state.selectedPlan;
        el.hidden = false;
      } else {
        el.hidden = true;
      }
    });

    document.querySelectorAll('.plan-card').forEach(function (card) {
      var isSelected = card.getAttribute('data-plan') === state.selectedPlan;
      card.classList.toggle('is-selected', isSelected);
      card.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
    });
  }

  function showThankYouState() {
    document.querySelectorAll('.waitlist-form').forEach(function (form) {
      form.hidden = true;
    });

    document.querySelectorAll('[data-thank-you]').forEach(function (panel) {
      var emailEl = panel.querySelector('[data-saved-email]');
      var planWrap = panel.querySelector('[data-saved-plan-wrap]');
      var planEl = panel.querySelector('[data-saved-plan]');

      if (emailEl) emailEl.textContent = state.submittedEmail;
      if (planWrap && planEl) {
        if (state.selectedPlan) {
          planEl.textContent = state.selectedPlan;
          planWrap.hidden = false;
        } else {
          planWrap.hidden = true;
        }
      }
      panel.hidden = false;
    });
  }

  function syncSurveyUI(selectedOption, statusText) {
    document.querySelectorAll('[data-survey-box]').forEach(function (box) {
      box.querySelectorAll('[data-survey-option]').forEach(function (btn) {
        var match = btn.getAttribute('data-survey-option') === selectedOption;
        btn.classList.toggle('is-selected', match);
        btn.disabled = true;
      });
      var otherWrap = box.querySelector('[data-survey-other-wrap]');
      if (otherWrap) otherWrap.hidden = true;
      var status = box.querySelector('[data-survey-status]');
      if (status) {
        status.textContent = statusText;
        status.hidden = false;
      }
    });
  }

  function submitSurveyAnswer(answerLabel, detailText) {
    if (state.surveyDone) return;
    state.surveyDone = true;

    var finalAnswer = detailText ? answerLabel + ': ' + detailText : answerLabel;
    syncSurveyUI(answerLabel, 'Thanks — saved with your signup.');

    saveSubmission({
      submission_id: state.submissionId,
      email: state.submittedEmail,
      plan: state.selectedPlan || 'None selected',
      survey_answer: finalAnswer,
      updated_at: new Date().toISOString()
    });
  }

  function initForms() {
    var forms = document.querySelectorAll('.waitlist-form');

    forms.forEach(function (form) {
      var location = form.getAttribute('data-form-location') || 'hero';
      var emailInput = form.querySelector('[data-email-input]');
      var submitBtn = form.querySelector('[data-submit-btn]');
      var errorEl = form.querySelector('.form-error');
      var honeypot = form.querySelector('[data-honeypot]');

      function clearError() {
        if (errorEl) {
          errorEl.textContent = '';
          errorEl.hidden = true;
        }
        if (emailInput) emailInput.removeAttribute('aria-invalid');
      }

      function showError(msg) {
        if (errorEl) {
          errorEl.textContent = msg;
          errorEl.hidden = false;
        }
        if (emailInput) {
          emailInput.setAttribute('aria-invalid', 'true');
          emailInput.focus();
        }
      }

      if (emailInput) {
        emailInput.addEventListener('input', clearError);
      }

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        clearError();

        var now = Date.now();
        if (state.isSubmitting || now - state.lastSubmitTs < SUBMIT_DEBOUNCE_MS) {
          return;
        }

        // Ignore spam submissions from the hidden field
        if (honeypot && honeypot.value.trim() !== '') {
          state.submittedEmail = (emailInput && emailInput.value.trim()) || 'you@example.com';
          showThankYouState();
          return;
        }

        var email = emailInput ? emailInput.value.trim() : '';
        if (!email || !isValidEmail(email)) {
          showError('Please enter a valid email address.');
          return;
        }

        state.isSubmitting = true;
        state.lastSubmitTs = now;
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'Joining...';
        }

        var id = generateId();
        state.submissionId = id;
        state.submittedEmail = email;

        saveSubmission({
          submission_id: id,
          email: email,
          plan: state.selectedPlan || 'None selected',
          survey_answer: '',
          form_location: location,
          created_at: new Date().toISOString()
        });

        showThankYouState();

        state.isSubmitting = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Join waitlist';
        }
      });
    });

    document.querySelectorAll('[data-clear-plan]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.selectedPlan = '';
        updatePlanIndicators();
      });
    });

    document.querySelectorAll('[data-survey-box]').forEach(function (box) {
      var otherWrap = box.querySelector('[data-survey-other-wrap]');
      var otherInput = box.querySelector('[data-survey-other-input]');
      var otherSubmit = box.querySelector('[data-survey-other-submit]');

      box.querySelectorAll('[data-survey-option]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (state.surveyDone) return;
          var choice = btn.getAttribute('data-survey-option');
          if (choice === 'Other') {
            if (otherWrap) {
              otherWrap.hidden = false;
              if (otherInput) otherInput.focus();
            }
            box.querySelectorAll('[data-survey-option]').forEach(function (b) {
              b.classList.toggle('is-selected', b === btn);
            });
            return;
          }
          submitSurveyAnswer(choice, '');
        });
      });

      if (otherSubmit) {
        otherSubmit.addEventListener('click', function () {
          var detail = otherInput ? otherInput.value.trim() : '';
          submitSurveyAnswer('Other', detail);
        });
      }

      if (otherInput) {
        otherInput.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') {
            e.preventDefault();
            var detail = otherInput.value.trim();
            submitSurveyAnswer('Other', detail);
          }
        });
      }
    });
  }

  function initPricingSelection() {
    document.querySelectorAll('.plan-card').forEach(function (card) {
      card.setAttribute('aria-pressed', 'false');
      card.addEventListener('click', function () {
        state.selectedPlan = card.getAttribute('data-plan') || '';
        updatePlanIndicators();

        var waitlistEl = document.getElementById('waitlist');
        if (waitlistEl) {
          try {
            waitlistEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          } catch (_) {
            waitlistEl.scrollIntoView(true);
          }
        }
        var heroEmail = document.getElementById('hero-email');
        if (heroEmail && !state.submittedEmail) {
          window.setTimeout(function () {
            try {
              heroEmail.focus({ preventScroll: true });
            } catch (_) {
              heroEmail.focus();
            }
          }, 350);
        }
      });
    });
  }

  function initSaltPreview() {
    var samples = {
      augmentin: {
        rx: 'Schedule-H Rx',
        salt: 'Amoxicillin 500mg + Clavulanic Acid 125mg',
        release: 'Tablet · Standard release · Verify strip label',
        brandName: 'Augmentin 625 Duo',
        brandMaker: 'GSK · Strip of 10',
        brandPrice: 223,
        genName: 'Moxikind-CV 625',
        genMaker: 'Mankind Pharma · Same composition',
        genPrice: 95,
        store: 'Apollo Pharmacy 24x7 · 1.1 km',
        eta: '14 min ETA',
        stock: '42 strips',
        keywords: ['augmentin', 'amoxicillin', 'clavulanic', 'clavam', 'moxikind', '625']
      },
      telma: {
        rx: 'Schedule-H Rx',
        salt: 'Telmisartan 40mg',
        release: 'Tablet · Standard release · Verify strip label',
        brandName: 'Telma 40',
        brandMaker: 'Glenmark · Strip of 30',
        brandPrice: 245,
        genName: 'Telmikind 40',
        genMaker: 'Mankind Pharma · Same composition',
        genPrice: 65,
        store: 'MedPlus Wellness Hub · 2.2 km',
        eta: '22 min ETA',
        stock: '50 strips',
        keywords: ['telma', 'telmisartan', 'telmikind', 'telday', 'telgard', '40']
      },
      pand: {
        rx: 'Schedule-H Rx',
        salt: 'Pantoprazole 40mg + Domperidone 30mg',
        release: 'Capsule · Modified release · Verify strip label',
        brandName: 'Pan-D Capsule PR',
        brandMaker: 'Alkem Labs · Strip of 15',
        brandPrice: 199,
        genName: 'Pantocid-DSR',
        genMaker: 'Sun Pharma · Same composition',
        genPrice: 78,
        store: 'Jan Aushadhi Kendra · 3.4 km',
        eta: '30 min ETA',
        stock: '64 strips',
        keywords: ['pan', 'pan-d', 'pantoprazole', 'domperidone', 'pantocid', 'acidity']
      },
      dolo: {
        rx: 'OTC No-Rx',
        salt: 'Paracetamol / Acetaminophen 650mg',
        release: 'Tablet · Standard release · Verify strip label',
        brandName: 'Dolo 650mg',
        brandMaker: 'Micro Labs · Strip of 15',
        brandPrice: 34,
        genName: 'Pacimol 650',
        genMaker: 'Ipca Labs · Same composition',
        genPrice: 14,
        store: 'Apollo Pharmacy 24x7 · 1.1 km',
        eta: '14 min ETA',
        stock: '185 strips',
        keywords: ['dolo', 'paracetamol', 'acetaminophen', 'calpol', 'crocin', 'pacimol', '650']
      },
      azithral: {
        rx: 'Schedule-H Rx',
        salt: 'Azithromycin 500mg',
        release: 'Tablet · Standard release · Verify strip label',
        brandName: 'Azithral 500',
        brandMaker: 'Alembic · Strip of 5',
        brandPrice: 132,
        genName: 'Azee 500',
        genMaker: 'Cipla Ltd · Same composition',
        genPrice: 54,
        store: 'Sanjivani Medicos · 4.8 km',
        eta: '38 min ETA',
        stock: '9 strips',
        keywords: ['azithral', 'azithromycin', 'azee', 'azento', '500']
      }
    };

    var tabs = document.querySelectorAll('[data-demo-key]');
    if (!tabs.length) return;

    var searchInput = document.querySelector('[data-demo-search]');
    var qtyButtons = document.querySelectorAll('[data-demo-qty]');
    var choiceButtons = document.querySelectorAll('[data-demo-choice]');
    var origTag = document.querySelector('[data-demo-orig-tag]');
    var barEl = document.querySelector('[data-demo-bar]');

    var fields = {
      rx: document.querySelector('[data-demo-rx]'),
      salt: document.querySelector('[data-demo-salt]'),
      release: document.querySelector('[data-demo-release]'),
      brandName: document.querySelector('[data-demo-brand-name]'),
      brandMaker: document.querySelector('[data-demo-brand-maker]'),
      brandPrice: document.querySelector('[data-demo-brand-price]'),
      genName: document.querySelector('[data-demo-gen-name]'),
      genMaker: document.querySelector('[data-demo-gen-maker]'),
      genPrice: document.querySelector('[data-demo-gen-price]'),
      saving: document.querySelector('[data-demo-saving]'),
      store: document.querySelector('[data-demo-store]'),
      eta: document.querySelector('[data-demo-eta]'),
      stock: document.querySelector('[data-demo-stock]')
    };

    var currentKey = 'augmentin';
    var currentQty = 1;
    var currentChoice = 'original';

    function render() {
      var item = samples[currentKey];
      if (!item) return;

      tabs.forEach(function (t) {
        var active = t.getAttribute('data-demo-key') === currentKey;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      choiceButtons.forEach(function (btn) {
        var isChosen = btn.getAttribute('data-demo-choice') === currentChoice;
        btn.classList.toggle('is-chosen', isChosen);
        btn.setAttribute('aria-pressed', isChosen ? 'true' : 'false');
      });

      if (origTag) {
        origTag.textContent = currentChoice === 'original' ? 'Selected' : 'Order original';
      }

      var brandTotal = item.brandPrice * currentQty;
      var genTotal = item.genPrice * currentQty;
      var saved = Math.max(0, brandTotal - genTotal);
      var pct = Math.round((saved / brandTotal) * 100);
      var barWidth = Math.max(12, Math.round((genTotal / brandTotal) * 100));

      if (fields.rx) fields.rx.textContent = item.rx;
      if (fields.salt) fields.salt.textContent = item.salt;
      if (fields.release) fields.release.textContent = item.release;
      if (fields.brandName) fields.brandName.textContent = item.brandName;
      if (fields.brandMaker) fields.brandMaker.textContent = item.brandMaker + (currentQty > 1 ? ' × ' + currentQty : '');
      if (fields.brandPrice) fields.brandPrice.textContent = '₹' + brandTotal;
      if (fields.genName) fields.genName.textContent = item.genName;
      if (fields.genMaker) fields.genMaker.textContent = item.genMaker;
      if (fields.genPrice) fields.genPrice.textContent = '₹' + genTotal;
      if (fields.saving) {
        fields.saving.textContent = currentChoice === 'alternative'
          ? 'Selected · Save ₹' + saved + ' (' + pct + '%)'
          : 'Save ₹' + saved + ' (' + pct + '%)';
      }
      if (fields.store) fields.store.textContent = item.store;
      if (fields.eta) fields.eta.textContent = item.eta;
      if (fields.stock) fields.stock.textContent = item.stock;
      if (barEl) barEl.style.width = barWidth + '%';
    }

    choiceButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        currentChoice = btn.getAttribute('data-demo-choice') || 'original';
        render();
      });
    });

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        currentKey = tab.getAttribute('data-demo-key');
        render();
      });
    });

    qtyButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        currentQty = parseInt(btn.getAttribute('data-demo-qty'), 10) || 1;
        qtyButtons.forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        render();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', function () {
        var q = searchInput.value.trim().toLowerCase();
        if (!q) return;
        var matchedKey = Object.keys(samples).find(function (k) {
          return samples[k].keywords.some(function (kw) {
            return kw.indexOf(q) !== -1 || q.indexOf(kw) !== -1;
          });
        });
        if (matchedKey && matchedKey !== currentKey) {
          currentKey = matchedKey;
          render();
        }
      });
    }

    render();
  }

  function initRxDecoder() {
    var toggleBtn = document.querySelector('[data-rx-toggle]');
    var rawView = document.querySelector('[data-rx-view="raw"]');
    var parsedView = document.querySelector('[data-rx-view="parsed"]');
    if (!toggleBtn || !rawView || !parsedView) return;

    toggleBtn.addEventListener('click', function () {
      var showParsed = parsedView.hidden;
      rawView.hidden = showParsed;
      parsedView.hidden = !showParsed;
      toggleBtn.setAttribute('aria-pressed', showParsed ? 'true' : 'false');
      toggleBtn.textContent = showParsed ? 'Show handwritten shorthand' : 'Show structured breakdown';
    });
  }

  function initDeliveryShowcase() {
    var stageInfo = {
      '1': {
        badge: '0–2 mins',
        title: 'Routed to nearest in-stock chemist',
        desc: 'Order MN-88412 is assigned to Apollo Pharmacy 24x7 (1.1 km away) with strip reservation and prescription attachment queued for Dr. Rakesh Verma (B.Pharm).'
      },
      '2': {
        badge: '2–5 mins',
        title: 'Pharmacist verifies Schedule-H Rx & batch expiry',
        desc: 'The store pharmacist confirms your prescription photo, checks strip seal integrity, and logs batch B26-AX9 (Exp: 08/2027) before packing.'
      },
      '3': {
        badge: '5–18 mins',
        title: 'Local rider picked up & en route to your door',
        desc: 'Dispatched from Model Town Main Market (1.1 km away). Estimated arrival in 14 minutes with live status updates.'
      },
      '4': {
        badge: 'At doorstep',
        title: '4-digit OTP verified before closing order',
        desc: 'Inspect the sealed strip first, share OTP 4928 with the rider, and complete UPI or Cash on Delivery payment safely.'
      }
    };

    var stageBtns = document.querySelectorAll('[data-stage]');
    var badgeEl = document.querySelector('[data-stage-badge]');
    var titleEl = document.querySelector('[data-stage-title]');
    var descEl = document.querySelector('[data-stage-desc]');

    stageBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var stage = btn.getAttribute('data-stage');
        var info = stageInfo[stage];
        if (!info) return;

        stageBtns.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });

        if (badgeEl) badgeEl.textContent = info.badge;
        if (titleEl) titleEl.textContent = info.title;
        if (descEl) descEl.textContent = info.desc;
      });
    });

    var radiusBtns = document.querySelectorAll('[data-radius-btn]');
    var storeItems = document.querySelectorAll('[data-store-dist]');

    radiusBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var maxDist = parseFloat(btn.getAttribute('data-radius-btn')) || 2.5;
        radiusBtns.forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        storeItems.forEach(function (item) {
          var dist = parseFloat(item.getAttribute('data-store-dist')) || 0;
          item.hidden = dist > maxDist;
        });
      });
    });
  }

  function initRevealObserver() {
    var nodes = document.querySelectorAll('.reveal');
    if (!nodes.length) return;

    if (!('IntersectionObserver' in window) ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      nodes.forEach(function (n) { n.classList.add('is-visible'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    nodes.forEach(function (node) {
      observer.observe(node);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initSaltPreview();
    initRxDecoder();
    initDeliveryShowcase();
    initPricingSelection();
    initForms();
    initRevealObserver();
  });
})();
