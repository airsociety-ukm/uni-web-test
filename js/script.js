/* University of Kamalia (UKM) Demo Website — Vanilla JS Interactions
   Frontend-only prototype: no backend, no database, no real form submission, no chatbot. */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* Footer year */
  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* Transient toast helper (bottom-left) */
  var toast = $('#toast');
  var toastTimer = null;
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.hidden = true; }, 3800);
  }

  /* Accessible Modal Controller */
  var modal = $('#detail-modal');
  var modalDialog = modal ? $('.ukm-modal__dialog', modal) : null;
  var modalTag = $('#modal-tag');
  var modalTitle = $('#modal-title');
  var modalBody = $('#modal-body');
  var modalFooter = $('#modal-footer');
  var modalCloseBtn = $('#modal-close');
  var lastFocusedEl = null;

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  function openModal(opts) {
    if (!modal) return;
    lastFocusedEl = document.activeElement;
    modalTag.textContent = opts.tag || 'Demonstration Entry';
    modalTitle.textContent = opts.title || 'Details';
    modalBody.innerHTML = opts.bodyHtml || '';
    modalFooter.innerHTML = opts.footerHtml || '<button type="button" class="ukm-btn ukm-btn--primary" data-modal-close>Close</button>';
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    if (modalDialog) modalDialog.focus();

    $$('[data-modal-nav]', modalFooter).forEach(function (linkBtn) {
      linkBtn.addEventListener('click', function () {
        closeModal();
      });
    });
  }

  if (modal) {
    modal.addEventListener('click', function (e) {
      if (e.target.closest('[data-modal-close]')) {
        closeModal();
      }
    });
    if (modalCloseBtn) {
      modalCloseBtn.addEventListener('click', closeModal);
    }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !modal.hidden) {
        closeModal();
      }
    });
  }

  /* Demo-only links (Student Portal, Faculty Portal, Calendar, Library, Social placeholders) */
  $$('[data-demo]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      var label = el.getAttribute('data-demo') || 'Demo link';
      var desc = el.getAttribute('data-demo-desc');
      if (desc && modal) {
        openModal({
          tag: 'Demo Link',
          title: label,
          bodyHtml:
            '<p>' + escapeHtml(desc) + '</p>' +
            '<p class="ukm-note">This static demonstration site has no backend services or user authentication.</p>'
        });
      } else {
        showToast(label + ' is a demonstration placeholder link.');
      }
    });
  });

  /* Mobile navigation */
  var navToggle = $('#nav-toggle');
  var navMenu = $('#nav-menu');
  function setNav(open) {
    if (!navToggle || !navMenu) return;
    navToggle.setAttribute('aria-expanded', String(open));
    navMenu.classList.toggle('is-open', open);
  }
  if (navToggle && navMenu) {
    navToggle.addEventListener('click', function () {
      setNav(navToggle.getAttribute('aria-expanded') !== 'true');
    });
    $$('a', navMenu).forEach(function (a) {
      a.addEventListener('click', function () { setNav(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
        setNav(false);
        navToggle.focus();
      }
    });
    document.addEventListener('click', function (e) {
      if (!navMenu.contains(e.target) && !navToggle.contains(e.target)) setNav(false);
    });
  }

  /* Active nav link on scroll */
  var navLinks = $$('.ukm-nav-link');
  var sectionIds = navLinks.map(function (l) { return l.getAttribute('href').slice(1); });
  function updateActive() {
    var y = window.scrollY + 130;
    var current = 'top';
    sectionIds.forEach(function (id) {
      var el = id === 'top' ? document.body : document.getElementById(id);
      if (el && el.offsetTop <= y) current = id;
    });
    navLinks.forEach(function (l) {
      l.classList.toggle('is-active', l.getAttribute('href') === '#' + current);
    });
  }
  window.addEventListener('scroll', updateActive, { passive: true });
  updateActive();

  /* Frontend Search */
  var searchToggle = $('#search-toggle');
  var searchPanel = $('#search-panel');
  var searchClose = $('#search-close');
  var searchInput = $('#search-input');
  var searchForm = $('#search-form');
  var searchResults = $('#search-results');
  var searchStatus = $('#search-status');

  var searchIndex = [
    { title: 'BS Computer Science', href: '#academics', type: 'Program' },
    { title: 'BS Information Technology', href: '#academics', type: 'Program' },
    { title: 'BS Software Engineering', href: '#academics', type: 'Program' },
    { title: 'BS Mathematics', href: '#academics', type: 'Program' },
    { title: 'BS English', href: '#academics', type: 'Program' },
    { title: 'BS Business Administration', href: '#academics', type: 'Program' },
    { title: 'Department of Computer Science', href: '#departments', type: 'Department' },
    { title: 'Department of Information Technology', href: '#departments', type: 'Department' },
    { title: 'Department of Mathematics', href: '#departments', type: 'Department' },
    { title: 'Department of English', href: '#departments', type: 'Department' },
    { title: 'Department of Management Sciences', href: '#departments', type: 'Department' },
    { title: 'Undergraduate Admissions & Requirements', href: '#admissions', type: 'Admissions' },
    { title: 'Application Process', href: '#admissions', type: 'Admissions' },
    { title: 'Important Dates (Demo)', href: '#admissions', type: 'Admissions' },
    { title: 'News & Announcements', href: '#news', type: 'News' },
    { title: 'Sports & Athletics', href: '#campus-life', type: 'Campus Life' },
    { title: 'Student Societies & Events', href: '#campus-life', type: 'Campus Life' },
    { title: 'Research Activities & Laboratories', href: '#research', type: 'Research' },
    { title: 'About University of Kamalia', href: '#about', type: 'About' },
    { title: 'Contact University of Kamalia', href: '#contact', type: 'Contact' }
  ];

  function runSearch(query) {
    var q = query.trim().toLowerCase();
    searchResults.innerHTML = '';
    if (!q) {
      searchStatus.textContent = 'Type a keyword to search programs, departments, or campus sections.';
      return;
    }
    var matches = searchIndex.filter(function (item) {
      return item.title.toLowerCase().indexOf(q) !== -1 || item.type.toLowerCase().indexOf(q) !== -1;
    });
    if (!matches.length) {
      searchStatus.textContent = 'No matching demo entries found for "' + query.trim() + '".';
      return;
    }
    searchStatus.textContent = matches.length + ' result' + (matches.length === 1 ? '' : 's') + ' found.';
    searchResults.innerHTML = matches.map(function (m) {
      return '<li><a href="' + m.href + '" data-search-link><span>' + escapeHtml(m.title) + '</span><small>' + escapeHtml(m.type) + '</small></a></li>';
    }).join('');
  }

  function setSearch(open) {
    if (!searchPanel || !searchToggle) return;
    searchPanel.hidden = !open;
    searchToggle.setAttribute('aria-expanded', String(open));
    if (open) {
      searchInput.focus();
    } else {
      searchResults.innerHTML = '';
      searchStatus.textContent = '';
    }
  }

  if (searchToggle && searchPanel) {
    searchToggle.addEventListener('click', function () {
      setSearch(searchPanel.hidden);
    });
    if (searchClose) {
      searchClose.addEventListener('click', function () {
        setSearch(false);
        searchToggle.focus();
      });
    }
    searchForm.addEventListener('submit', function (e) {
      e.preventDefault();
      runSearch(searchInput.value);
    });
    searchInput.addEventListener('input', function () { runSearch(searchInput.value); });
    searchResults.addEventListener('click', function (e) {
      if (e.target.closest('[data-search-link]')) setSearch(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !searchPanel.hidden) {
        setSearch(false);
        searchToggle.focus();
      }
    });
  }

  /* Program Details Modal */
  var programCatalog = {
    'BS Computer Science': {
      department: 'Department of Computer Science',
      duration: '4 Years / 8 Semesters (Demo)',
      level: 'Undergraduate Degree (Placeholder)',
      summary: 'Covers core computing theory, algorithms, operating systems, databases, artificial intelligence, and capstone software development.',
      topics: ['Data Structures & Algorithms', 'Artificial Intelligence', 'Operating Systems', 'Database Management Systems']
    },
    'BS Information Technology': {
      department: 'Department of Information Technology',
      duration: '4 Years / 8 Semesters (Demo)',
      level: 'Undergraduate Degree (Placeholder)',
      summary: 'Focuses on enterprise networking, cloud infrastructure, cybersecurity fundamentals, web technologies, and IT systems administration.',
      topics: ['Computer Networks', 'Cloud Computing', 'Information Security', 'Systems & Database Administration']
    },
    'BS Software Engineering': {
      department: 'Department of Computer Science',
      duration: '4 Years / 8 Semesters (Demo)',
      level: 'Undergraduate Degree (Placeholder)',
      summary: 'Emphasizes software requirements, architecture, automated testing, project management, and collaborative engineering lifecycles.',
      topics: ['Software Design & Architecture', 'Software Quality Assurance', 'Web & Mobile Engineering', 'DevOps & Release Engineering']
    },
    'BS Mathematics': {
      department: 'Department of Mathematics',
      duration: '4 Years / 8 Semesters (Demo)',
      level: 'Undergraduate Degree (Placeholder)',
      summary: 'Builds analytical depth across pure mathematics, differential equations, numerical computation, and applied statistical modelling.',
      topics: ['Linear Algebra & Calculus', 'Differential Equations', 'Probability & Statistics', 'Numerical Analysis']
    },
    'BS English': {
      department: 'Department of English',
      duration: '4 Years / 8 Semesters (Demo)',
      level: 'Undergraduate Degree (Placeholder)',
      summary: 'Explores world and English literature, theoretical and applied linguistics, research methodology, and professional communication.',
      topics: ['Classical & Modern Literature', 'Applied Linguistics', 'Academic Research & Writing', 'Discourse & Media Studies']
    },
    'BS Business Administration': {
      department: 'Department of Management Sciences',
      duration: '4 Years / 8 Semesters (Demo)',
      level: 'Undergraduate Degree (Placeholder)',
      summary: 'Prepares students in accounting, corporate finance, marketing, human resource management, and entrepreneurial strategy.',
      topics: ['Financial Accounting', 'Marketing Strategy', 'Organizational Leadership', 'Operations & Supply Chain']
    }
  };

  function openProgramModal(programName) {
    var info = programCatalog[programName];
    if (!info) {
      showToast(programName + ': demonstration placeholder entry.');
      return;
    }
    var listItems = info.topics.map(function (t) { return '<li>' + escapeHtml(t) + '</li>'; }).join('');
    openModal({
      tag: 'Demonstration Program Entry',
      title: programName,
      bodyHtml:
        '<p>' + escapeHtml(info.summary) + '</p>' +
        '<div class="ukm-modal__meta">' +
          '<div><strong>Department</strong><span>' + escapeHtml(info.department) + '</span></div>' +
          '<div><strong>Sample Duration</strong><span>' + escapeHtml(info.duration) + '</span></div>' +
        '</div>' +
        '<p><strong>Sample Focus Areas (Placeholder):</strong></p>' +
        '<ul class="ukm-bullets">' + listItems + '</ul>' +
        '<p class="ukm-note">Note: This is a demonstration entry and does not represent a verified official degree offering.</p>',
      footerHtml:
        '<a href="#admissions" class="ukm-btn ukm-btn--gold" data-modal-nav>Admissions Info</a>' +
        '<button type="button" class="ukm-btn ukm-btn--primary" data-modal-close>Close</button>'
    });
  }

  document.addEventListener('click', function (e) {
    var progBtn = e.target.closest('[data-program]');
    if (progBtn) {
      openProgramModal(progBtn.getAttribute('data-program'));
    }
  });

  /* Learn More toggle */
  var learnMore = $('#learn-more');
  var aboutMore = $('#about-more');
  if (learnMore && aboutMore) {
    learnMore.addEventListener('click', function () {
      var willShow = aboutMore.hidden;
      aboutMore.hidden = !willShow;
      learnMore.textContent = willShow ? 'Show Less' : 'Learn More';
      learnMore.setAttribute('aria-expanded', String(willShow));
    });
  }

  /* Departments Interactive Spotlight */
  var deptButtons = $$('.ukm-dept');
  var deptNameEl = $('#dept-name');
  var deptDescEl = $('#dept-desc');
  var deptLabsEl = $('#dept-labs');
  var deptEmailEl = $('#dept-email');
  var deptProgBtn = $('#dept-program-btn');

  var deptData = {
    'Department of Computer Science': {
      desc: 'Focuses on foundational computing theory, algorithms, intelligent systems, and collaborative software engineering laboratories.',
      labs: 'Computing & AI Lab, Systems Studio (placeholder)',
      email: 'cs@demo-ukm.example',
      program: 'BS Computer Science'
    },
    'Department of Information Technology': {
      desc: 'Covers enterprise networking, cloud infrastructure, cybersecurity practices, and applied IT infrastructure management.',
      labs: 'Networking & Cybersecurity Lab (placeholder)',
      email: 'it@demo-ukm.example',
      program: 'BS Information Technology'
    },
    'Department of Mathematics': {
      desc: 'Advances instruction and inquiry in pure and applied mathematics, statistical inference, and computational modelling.',
      labs: 'Scientific Computing Studio (placeholder)',
      email: 'math@demo-ukm.example',
      program: 'BS Mathematics'
    },
    'Department of English': {
      desc: 'Supports literary scholarship, theoretical and applied linguistics, academic writing, and communication skill development.',
      labs: 'Language & Seminar Resource Room (placeholder)',
      email: 'english@demo-ukm.example',
      program: 'BS English'
    },
    'Department of Management Sciences': {
      desc: 'Develops analytical grounding in finance, marketing, operations, organizational behaviour, and regional entrepreneurship.',
      labs: 'Business Case & Analytics Lab (placeholder)',
      email: 'management@demo-ukm.example',
      program: 'BS Business Administration'
    }
  };

  deptButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var name = btn.getAttribute('data-dept');
      var info = deptData[name];
      deptButtons.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
      btn.setAttribute('aria-pressed', 'true');
      if (info && deptNameEl) {
        deptNameEl.textContent = name;
        deptDescEl.textContent = info.desc;
        deptLabsEl.textContent = info.labs;
        deptEmailEl.textContent = info.email;
        deptProgBtn.setAttribute('data-program', info.program);
        deptProgBtn.innerHTML = 'Explore ' + escapeHtml(info.program) + ' &rarr;';
      }
    });
  });

  /* Admissions tabs (WAI-ARIA tabs pattern with arrow, Home, End keys) */
  var tabs = $$('[role="tab"]');
  function activateTab(tab) {
    tabs.forEach(function (t) {
      var selected = t === tab;
      t.setAttribute('aria-selected', String(selected));
      t.tabIndex = selected ? 0 : -1;
      t.classList.toggle('is-active', selected);
    });
    var key = tab.getAttribute('data-tab');
    $$('[data-panel]').forEach(function (p) {
      p.hidden = p.getAttribute('data-panel') !== key;
    });
    var panel = $('#panel-admissions');
    if (panel) panel.setAttribute('aria-labelledby', tab.id);
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { activateTab(tab); });
    tab.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === 'Home') next = tabs[0];
      if (e.key === 'End') next = tabs[tabs.length - 1];
      if (next) {
        e.preventDefault();
        next.focus();
        activateTab(next);
      }
    });
  });

  /* Apply for Admission button (demo notice) */
  var applyBtn = $('#apply-btn');
  var applyMsg = $('#apply-msg');
  if (applyBtn) {
    applyBtn.addEventListener('click', function () {
      if (applyMsg) {
        applyMsg.textContent = 'Demonstration Notice: Admissions are not open. Requirements and dates displayed above are placeholders.';
      }
      openModal({
        tag: 'Demo Admissions Notice',
        title: 'Applications Are Not Currently Open',
        bodyHtml:
          '<p>This website is a frontend demonstration prototype for the University of Kamalia.</p>' +
          '<p>All admission schedules, requirements, and application steps are fictional placeholders, and no online application portal is connected.</p>',
        footerHtml:
          '<a href="#contact" class="ukm-btn ukm-btn--gold" data-modal-nav>Go to Contact Form</a>' +
          '<button type="button" class="ukm-btn ukm-btn--primary" data-modal-close>Understood</button>'
      });
    });
  }

  /* News Notice Modal */
  var newsItems = {
    prospectus: {
      tag: 'Admissions Information (Demo)',
      title: 'Sample: Undergraduate Prospectus Preview',
      body: 'This placeholder notice demonstrates how prospective students would read about sample undergraduate offerings, general eligibility outlines, and departmental overviews. No actual admissions cycle is active.'
    },
    showcase: {
      tag: 'University Events (Demo)',
      title: 'Sample: Annual Student Innovation Showcase',
      body: 'A fictional announcement illustrating an annual campus exhibition where student teams present computing prototypes, mathematical models, and community projects.'
    },
    exams: {
      tag: 'Examination Notifications (Demo)',
      title: 'Sample: Mid-Term Examination Guidelines',
      body: 'Placeholder notification text demonstrating how examination schedules, room seating reminders, and academic conduct guidelines appear on a university portal.'
    },
    calendar: {
      tag: 'Academic Calendar Updates (Demo)',
      title: 'Sample: Term Schedule Overview',
      body: 'Fictional academic calendar summary showing placeholder milestones such as orientation week, course registration, mid-term assessments, and final examinations.'
    }
  };

  $$('[data-news]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = newsItems[btn.getAttribute('data-news')];
      if (!item) return;
      openModal({
        tag: item.tag,
        title: item.title,
        bodyHtml:
          '<p>' + escapeHtml(item.body) + '</p>' +
          '<p class="ukm-note">Demonstration content only. This is not an official university announcement.</p>'
      });
    });
  });

  /* Contact form (validation + demo confirmation, no submission) */
  var form = $('#contact-form');
  var formStatus = $('#form-status');
  if (form) {
    var rules = {
      name: function (v) { return v.trim().length >= 2 ? '' : 'Please enter your full name.'; },
      email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Please enter a valid email address.'; },
      message: function (v) { return v.trim().length >= 10 ? '' : 'Please write a message of at least 10 characters.'; }
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var valid = true;
      Object.keys(rules).forEach(function (key) {
        var input = form.elements[key];
        var msg = rules[key](input.value);
        var field = input.closest('.ukm-field');
        var errEl = $('#cf-' + key + '-err');
        errEl.textContent = msg;
        field.classList.toggle('has-error', !!msg);
        input.setAttribute('aria-invalid', String(!!msg));
        if (msg) valid = false;
      });
      if (!valid) {
        formStatus.textContent = 'Please correct the highlighted fields.';
        var firstBad = form.querySelector('.has-error input, .has-error textarea');
        if (firstBad) firstBad.focus();
        return;
      }
      formStatus.textContent = 'Demo confirmation: Your message was validated locally and not submitted (frontend-only demo).';
      form.reset();
    });
  }
})();
