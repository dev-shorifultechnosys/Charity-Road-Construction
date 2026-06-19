(() => {
  const html = document.documentElement;
  const body = document.body;
  const storageKey = 'mkh_demo_donations_v2';
  const langToggle = document.getElementById('langToggle');
  const langCurrent = document.querySelector('.lang-current');
  const navLinks = document.getElementById('navLinks');
  const menuBtn = document.querySelector('.menu-button');
  const amountButtons = document.querySelectorAll('.amount-btn');
  const selectedAmount = document.getElementById('selectedAmount');
  const donationForm = document.getElementById('donationForm');
  const receiptModal = document.getElementById('receiptModal');
  const receiptText = document.getElementById('receiptText');
  const receiptBox = document.getElementById('receiptBox');
  const downloadReceiptBtn = document.getElementById('downloadReceiptBtn');

  const state = {
    lang: localStorage.getItem('mkh_lang') || 'ar',
    amount: Number(localStorage.getItem('mkh_selected_amount') || 50),
    lastReceipt: null,
    donations: safeJson(localStorage.getItem(storageKey), [])
  };

  function safeJson(value, fallback) {
    try { return JSON.parse(value || ''); } catch { return fallback; }
  }

  function money(value) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(Number(value) || 0);
  }

  function setLanguage(lang) {
    state.lang = lang;
    localStorage.setItem('mkh_lang', lang);
    html.lang = lang;
    html.dir = lang === 'ar' ? 'rtl' : 'ltr';
    body.dir = html.dir;

    document.querySelectorAll('[data-ar][data-en]').forEach((el) => {
      el.textContent = el.dataset[lang] || el.textContent;
    });

    document.querySelectorAll('[data-placeholder-ar][data-placeholder-en]').forEach((el) => {
      el.placeholder = lang === 'ar' ? el.dataset.placeholderAr : el.dataset.placeholderEn;
    });

    if (langCurrent) langCurrent.textContent = lang === 'ar' ? 'EN' : 'AR';
    document.title = lang === 'ar'
      ? (body.classList.contains('admin-page') ? 'لوحة الإدارة | مسارات الخير' : 'مسارات الخير | مبادرة إنشاء وصيانة الطرق')
      : (body.classList.contains('admin-page') ? 'Admin Dashboard | Masarat Al Khair' : 'Masarat Al Khair | Road Construction & Care');

    renderAdminDashboard();
    renderCampaignPreview();
  }

  function downloadText(filename, text, type = 'text/plain;charset=utf-8') {
    const blob = new Blob([text], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function saveDonations() {
    localStorage.setItem(storageKey, JSON.stringify(state.donations));
  }

  function openModal() {
    if (!receiptModal) return;
    receiptModal.classList.add('active');
    receiptModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    if (!receiptModal) return;
    receiptModal.classList.remove('active');
    receiptModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function updateAmount(value) {
    state.amount = Number(value) > 0 ? Number(value) : 50;
    localStorage.setItem('mkh_selected_amount', String(state.amount));
    if (selectedAmount) selectedAmount.textContent = String(state.amount);
  }

  amountButtons.forEach((button) => {
    button.addEventListener('click', () => {
      amountButtons.forEach((btn) => btn.classList.remove('active'));
      button.classList.add('active');
      const amount = Number(button.dataset.amount);
      if (amount === 0) {
        const custom = prompt(state.lang === 'ar' ? 'اكتب المبلغ بالدولار' : 'Enter amount in USD');
        updateAmount(Number(custom || 50));
      } else {
        updateAmount(amount);
      }
    });
  });

  donationForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(donationForm);
    const donation = {
      receiptId: `MKH-${Date.now().toString().slice(-8)}`,
      date: new Date().toISOString(),
      name: String(data.get('donorName') || '').trim(),
      email: String(data.get('donorEmail') || '').trim(),
      project: String(data.get('project') || 'General Road Fund'),
      amount: state.amount,
      recurring: Boolean(data.get('monthly'))
    };

    state.lastReceipt = donation;
    state.donations.unshift(donation);
    saveDonations();

    const labels = state.lang === 'ar'
      ? { thanks: 'شكرًا لك. تم تسجيل تبرع تجريبي بقيمة', receipt: 'رقم الإيصال', donor: 'المتبرع', email: 'البريد', project: 'المشروع', amount: 'المبلغ', type: 'نوع التبرع', once: 'مرة واحدة', monthly: 'شهري' }
      : { thanks: 'Thank you. A demo donation was recorded for', receipt: 'Receipt ID', donor: 'Donor', email: 'Email', project: 'Project', amount: 'Amount', type: 'Donation type', once: 'One-time', monthly: 'Monthly' };

    if (receiptText) receiptText.textContent = `${labels.thanks} ${money(donation.amount)}.`;
    if (receiptBox) {
      receiptBox.innerHTML = `
        <div><strong>${labels.receipt}:</strong> ${donation.receiptId}</div>
        <div><strong>${labels.donor}:</strong> ${escapeHtml(donation.name)}</div>
        <div><strong>${labels.email}:</strong> ${escapeHtml(donation.email)}</div>
        <div><strong>${labels.project}:</strong> ${escapeHtml(donation.project)}</div>
        <div><strong>${labels.amount}:</strong> ${money(donation.amount)}</div>
        <div><strong>${labels.type}:</strong> ${donation.recurring ? labels.monthly : labels.once}</div>`;
    }
    donationForm.reset();
    updateAmount(state.amount);
    openModal();
  });

  function escapeHtml(text) {
    return String(text).replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#039;', '"': '&quot;' }[char]));
  }

  downloadReceiptBtn?.addEventListener('click', () => {
    if (!state.lastReceipt) return;
    const d = state.lastReceipt;
    const text = `Masarat Al Khair Demo Receipt\nReceipt ID: ${d.receiptId}\nDate: ${d.date}\nDonor: ${d.name}\nEmail: ${d.email}\nProject: ${d.project}\nAmount: ${money(d.amount)}\nType: ${d.recurring ? 'Monthly' : 'One-time'}\n\nProduction note: issue official receipts only after payment gateway confirmation.`;
    downloadText(`${d.receiptId}.txt`, text);
  });

  document.querySelectorAll('[data-close-modal]').forEach((el) => el.addEventListener('click', closeModal));
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeModal(); });

  langToggle?.addEventListener('click', () => setLanguage(state.lang === 'ar' ? 'en' : 'ar'));

  menuBtn?.addEventListener('click', () => {
    const isOpen = navLinks?.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(Boolean(isOpen)));
  });

  navLinks?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      menuBtn?.setAttribute('aria-expanded', 'false');
    });
  });

  document.getElementById('contactForm')?.addEventListener('submit', (event) => {
    event.preventDefault();
    alert(state.lang === 'ar' ? 'تم إرسال الرسالة تجريبيًا.' : 'Demo message sent.');
    event.target.reset();
  });

  function donationsToCsv() {
    const rows = [
      ['receipt_id', 'date', 'name', 'email', 'project', 'amount', 'recurring'],
      ...state.donations.map((d) => [d.receiptId, d.date, d.name, d.email, d.project, d.amount, d.recurring])
    ];
    return rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
  }

  document.getElementById('exportAdminCsv')?.addEventListener('click', () => {
    downloadText('masarat-donation-demo-report.csv', donationsToCsv(), 'text/csv;charset=utf-8');
  });

  document.getElementById('seedDemoBtn')?.addEventListener('click', () => {
    const samples = [
      { name: 'Ahmed Al Noor', email: 'ahmed@example.com', project: 'Green Valley Road', amount: 100, recurring: false },
      { name: 'Sara Khalid', email: 'sara@example.com', project: 'Safe School Route', amount: 50, recurring: true },
      { name: 'Omar Foundation', email: 'admin@omar.org', project: 'Local Market Road', amount: 250, recurring: false }
    ].map((item, index) => ({ ...item, receiptId: `MKH-DEMO${index + 1}`, date: new Date(Date.now() - index * 86400000).toISOString() }));
    state.donations = [...samples, ...state.donations];
    saveDonations();
    renderAdminDashboard();
  });

  function renderAdminDashboard() {
    const rows = document.getElementById('donationRows');
    const totalEl = document.getElementById('dashTotal');
    const countEl = document.getElementById('dashCount');
    const averageEl = document.getElementById('dashAverage');
    const monthlyEl = document.getElementById('dashMonthly');
    if (!rows && !totalEl) return;

    const total = state.donations.reduce((sum, d) => sum + Number(d.amount || 0), 0);
    const count = state.donations.length;
    const monthly = state.donations.filter((d) => d.recurring).length;
    if (totalEl) totalEl.textContent = money(total);
    if (countEl) countEl.textContent = String(count);
    if (averageEl) averageEl.textContent = money(count ? total / count : 0);
    if (monthlyEl) monthlyEl.textContent = String(monthly);

    if (rows) {
      const once = state.lang === 'ar' ? 'مرة واحدة' : 'One-time';
      const monthlyLabel = state.lang === 'ar' ? 'شهري' : 'Monthly';
      rows.innerHTML = state.donations.length
        ? state.donations.slice(0, 50).map((d) => `
          <tr>
            <td>${escapeHtml(d.receiptId)}</td>
            <td>${escapeHtml(d.name)}</td>
            <td>${escapeHtml(d.project)}</td>
            <td>${money(d.amount)}</td>
            <td>${d.recurring ? monthlyLabel : once}</td>
          </tr>`).join('')
        : `<tr><td colspan="5">${state.lang === 'ar' ? 'لا توجد تبرعات تجريبية بعد.' : 'No demo donations yet.'}</td></tr>`;
    }
  }

  const campaignForm = document.getElementById('campaignForm');
  campaignForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(campaignForm);
    localStorage.setItem('mkh_campaign_demo', JSON.stringify({
      name: data.get('campaignName'),
      goal: Number(data.get('campaignGoal') || 0),
      raised: Number(data.get('campaignRaised') || 0)
    }));
    renderCampaignPreview();
  });

  function renderCampaignPreview() {
    const box = document.getElementById('campaignPreview');
    if (!box) return;
    const saved = safeJson(localStorage.getItem('mkh_campaign_demo'), { name: 'طريق الوادي الأخضر', goal: 150000, raised: 92000 });
    const percent = saved.goal > 0 ? Math.min(100, Math.round((saved.raised / saved.goal) * 100)) : 0;
    box.innerHTML = `<strong>${escapeHtml(saved.name || '')}</strong><div class="progress-line"><b>${percent}%</b><span><i style="width:${percent}%"></i></span></div><p>${money(saved.raised)} / ${money(saved.goal)}</p>`;
  }

  const revealObserver = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 })
    : null;

  document.querySelectorAll('.reveal').forEach((el) => {
    if (revealObserver) revealObserver.observe(el);
    else el.classList.add('in-view');
  });

  const fallbackSvg = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800"><rect width="1200" height="800" fill="#DCE7E2"/><path d="M120 610C290 340 520 180 1030 120" stroke="#007A78" stroke-width="38" stroke-linecap="round" fill="none"/><path d="M220 650C360 450 540 300 1020 210" stroke="#F5B72E" stroke-width="28" stroke-linecap="round" fill="none"/><text x="80" y="120" fill="#062B31" font-family="Arial" font-size="54" font-weight="700">Masarat Al Khair</text><text x="80" y="185" fill="#65777A" font-family="Arial" font-size="28">Road project image</text></svg>`);
  document.querySelectorAll('img').forEach((img) => {
    img.addEventListener('error', () => {
      if (!img.src.startsWith('data:image')) {
        img.src = fallbackSvg;
        img.classList.add('image-fallback');
      }
    });
  });

  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
  updateAmount(state.amount);
  renderAdminDashboard();
  renderCampaignPreview();
  setLanguage(state.lang);
})();
