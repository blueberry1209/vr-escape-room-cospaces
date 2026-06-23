/* ========================================
   VR 방탈출 수업 웹페이지 - 공통 스크립트
   ======================================== */

// ── Active Nav Link ──────────────────────
document.addEventListener('DOMContentLoaded', () => {
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === path || (path === '' && href === 'index.html')) {
      a.classList.add('active');
    }
  });

  initAll();
});

function initAll() {
  initTheoryTabs();
  initQuizzes();
  initPracticeSteps();
  initFAQ();
  initGalleryLikes();
  initGalleryFilter();
  initProgressBar();
  initToast();
}

// ── Theory Tabs ──────────────────────────
function initTheoryTabs() {
  const tabs = document.querySelectorAll('.theory-tab');
  if (!tabs.length) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      tabs.forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.theory-tab-content').forEach(c => c.classList.remove('active'));
      tab.classList.add('active');
      const content = document.getElementById(target);
      if (content) content.classList.add('active');
    });
  });
}

// ── Quiz System ──────────────────────────
function initQuizzes() {
  document.querySelectorAll('.quiz-box').forEach(box => {
    const submitBtn = box.querySelector('.quiz-submit');
    if (!submitBtn) return;

    submitBtn.addEventListener('click', () => {
      let correct = 0, total = 0;
      box.querySelectorAll('.quiz-question').forEach(q => {
        total++;
        const selected = q.querySelector('input[type="radio"]:checked');
        const options = q.querySelectorAll('.quiz-option');
        options.forEach(opt => opt.classList.remove('correct', 'wrong'));

        if (selected) {
          const parentOpt = selected.closest('.quiz-option');
          if (selected.dataset.correct === 'true') {
            parentOpt.classList.add('correct');
            correct++;
          } else {
            parentOpt.classList.add('wrong');
            // highlight correct answer
            q.querySelectorAll('input[type="radio"]').forEach(radio => {
              if (radio.dataset.correct === 'true') {
                radio.closest('.quiz-option').classList.add('correct');
              }
            });
          }
        }
      });

      const result = box.querySelector('.quiz-result');
      if (result) {
        result.style.display = 'block';
        if (correct === total) {
          result.className = 'quiz-result pass';
          result.textContent = `🎉 정답입니다! ${correct}/${total}문제 모두 맞혔어요!`;
        } else {
          result.className = 'quiz-result fail';
          result.textContent = `${correct}/${total}문제 정답. 틀린 문제를 다시 확인해보세요.`;
        }
      }
    });
  });
}

// ── Practice Steps ───────────────────────
function initPracticeSteps() {
  const navItems = document.querySelectorAll('.step-nav-item');
  if (!navItems.length) return;

  const savedProgress = JSON.parse(localStorage.getItem('vr_step_progress') || '{}');

  // Restore done state
  navItems.forEach(item => {
    const step = item.dataset.step;
    if (savedProgress[step]) item.classList.add('done');
  });

  updateProgress();

  navItems.forEach(item => {
    item.addEventListener('click', () => {
      const step = item.dataset.step;
      navItems.forEach(n => n.classList.remove('active'));
      document.querySelectorAll('.step-content').forEach(c => c.classList.remove('active'));
      item.classList.add('active');
      const content = document.getElementById('step-' + step);
      if (content) content.classList.add('active');
    });
  });

  // Complete buttons
  document.querySelectorAll('.complete-btn').forEach(btn => {
    const step = btn.dataset.step;
    if (savedProgress[step]) {
      btn.classList.add('done');
      btn.textContent = '✅ 완료됨';
    }

    btn.addEventListener('click', () => {
      const progress = JSON.parse(localStorage.getItem('vr_step_progress') || '{}');
      progress[step] = true;
      localStorage.setItem('vr_step_progress', JSON.stringify(progress));

      btn.classList.add('done');
      btn.textContent = '✅ 완료됨';

      const navItem = document.querySelector(`.step-nav-item[data-step="${step}"]`);
      if (navItem) navItem.classList.add('done');

      updateProgress();
      showToast(`STEP ${step} 완료! 잘 했어요 🎉`);

      // Auto go to next step
      const nextStep = parseInt(step) + 1;
      const nextItem = document.querySelector(`.step-nav-item[data-step="${nextStep}"]`);
      if (nextItem) setTimeout(() => nextItem.click(), 600);
    });
  });

  // Nav buttons (prev/next)
  document.querySelectorAll('.btn-step-prev').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.target;
      const item = document.querySelector(`.step-nav-item[data-step="${target}"]`);
      if (item) item.click();
    });
  });
  document.querySelectorAll('.btn-step-next').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.target;
      const item = document.querySelector(`.step-nav-item[data-step="${target}"]`);
      if (item) item.click();
    });
  });
}

function updateProgress() {
  const total = document.querySelectorAll('.step-nav-item').length;
  if (!total) return;
  const saved = JSON.parse(localStorage.getItem('vr_step_progress') || '{}');
  const done = Object.values(saved).filter(Boolean).length;
  const pct = Math.min(Math.round((done / total) * 100), 100);

  const fill = document.querySelector('.prog-fill');
  const label = document.querySelector('.prog-pct');
  if (fill) fill.style.width = pct + '%';
  if (label) label.textContent = pct + '%';
}

// ── FAQ Accordion ─────────────────────────
function initFAQ() {
  document.querySelectorAll('.faq-item').forEach(item => {
    const question = item.querySelector('.faq-question');
    if (!question) return;
    question.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });
}

// ── Gallery Likes ────────────────────────
function initGalleryLikes() {
  const liked = JSON.parse(localStorage.getItem('vr_gallery_likes') || '{}');

  document.querySelectorAll('.like-btn').forEach(btn => {
    const id = btn.dataset.id;
    const countEl = btn.querySelector('.like-count');
    let count = parseInt(btn.dataset.count || '0');

    if (liked[id]) {
      btn.classList.add('liked');
      if (countEl) countEl.textContent = count + 1;
    }

    btn.addEventListener('click', () => {
      const likes = JSON.parse(localStorage.getItem('vr_gallery_likes') || '{}');
      if (likes[id]) {
        delete likes[id];
        btn.classList.remove('liked');
        if (countEl) countEl.textContent = count;
      } else {
        likes[id] = true;
        btn.classList.add('liked');
        if (countEl) countEl.textContent = count + 1;
      }
      localStorage.setItem('vr_gallery_likes', JSON.stringify(likes));
    });
  });
}

// ── Gallery Filter ────────────────────────
function initGalleryFilter() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  if (!filterBtns.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;

      document.querySelectorAll('.gallery-card').forEach(card => {
        if (filter === 'all' || card.dataset.class === filter) {
          card.style.display = '';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

// ── Progress Bar (page scroll) ───────────
function initProgressBar() {
  const bar = document.getElementById('scroll-progress');
  if (!bar) return;
  window.addEventListener('scroll', () => {
    const scrolled = (document.documentElement.scrollTop / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
    bar.style.width = scrolled + '%';
  });
}

// ── Toast Notification ────────────────────
let toastTimer;
function showToast(msg) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

// ── Smooth Scroll for anchor links ───────
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    e.preventDefault();
    const target = document.querySelector(a.getAttribute('href'));
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});
