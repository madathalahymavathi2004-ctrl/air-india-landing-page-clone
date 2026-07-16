// Search Toggle
document.getElementById('searchToggle').addEventListener('click', function(e) {
  e.preventDefault();
  document.getElementById('searchPanel').classList.remove('d-none');
  document.getElementById('searchOverlay').classList.remove('d-none');
});

// Close Search
function closeSearch() {
  document.getElementById('searchPanel').classList.add('d-none');
  document.getElementById('searchOverlay').classList.add('d-none');
}

document.getElementById('searchClose').addEventListener('click', closeSearch);
document.getElementById('searchOverlay').addEventListener('click', closeSearch);
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') closeSearch();
});


// Tab switching
const tabMap = {
  'SEARCH FLIGHTS':  'content-search',
  'MANAGE BOOKING':  'content-manage',
  'CHECK-IN':        'content-checkin',
  'FLIGHT STATUS':   'content-status',
  'eZ Booking':      'content-ez',
};

document.querySelectorAll('.booking-tab').forEach(tab => {
  tab.addEventListener('click', function () {
    document.querySelectorAll('.booking-tab').forEach(t => t.classList.remove('active'));
    this.classList.add('active');
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    const id = tabMap[this.textContent.trim()];
    if (id) document.getElementById(id).classList.add('active');
  });
});


// Deals Carousel
const track = document.getElementById('dealsTrack');
const dots = document.querySelectorAll('.deal-dot');
let currentSlide = 0;

function goToSlide(index) {
  currentSlide = index;
  const cardWidth = track.querySelector('.deal-card').offsetWidth + 16;
  track.style.transform = `translateX(-${currentSlide * cardWidth}px)`;
  dots.forEach(d => d.classList.remove('active'));
  dots[currentSlide].classList.add('active');
}

dots.forEach((dot, i) => {
  dot.addEventListener('click', () => goToSlide(i));
});


// Flight Status Date Dropdown
const dateBtn = document.getElementById('dateDropdownBtn');
const dateList = document.getElementById('dateDropdownList');
const dateLabel = document.getElementById('dateDropdownLabel');
const dateChevron = document.getElementById('dateChevron');

if (dateBtn) {
  const today = new Date();
  for (let i = 0; i < 5; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const li = document.createElement('li');
    li.textContent = label;
    li.addEventListener('click', () => {
      dateLabel.textContent = label;
      dateLabel.style.color = '#222';
      dateLabel.style.fontWeight = '600';
      dateList.style.display = 'none';
      dateChevron.style.transform = 'rotate(0deg)';
      isOpen = false;
    });
    dateList.appendChild(li);
  }

  let isOpen = false;

  dateBtn.addEventListener('click', () => {
    isOpen = !isOpen;
    dateList.style.display = isOpen ? 'block' : 'none';
    dateChevron.style.transform = isOpen ? 'rotate(180deg)' : 'rotate(0deg)';
  });

  document.addEventListener('click', (e) => {
    if (!dateBtn.contains(e.target)) {
      isOpen = false;
      dateList.style.display = 'none';
      dateChevron.style.transform = 'rotate(0deg)';
    }
  });
}


// Pay By Dropdown
const payBtn = document.getElementById('payDropdownBtn');
const payList = document.getElementById('payDropdownList');
const payLabel = document.getElementById('payDropdownLabel');
const payChevron = document.getElementById('payChevron');

const payOptions = ['Cash', 'Cash + Points (Always Available)', 'Points (Best Value Rewards)'];

if (payBtn) {
  payOptions.forEach(option => {
    const li = document.createElement('li');
    li.textContent = option;
    li.addEventListener('click', () => {
      payLabel.textContent = option;
      payList.style.display = 'none';
      payChevron.style.transform = 'rotate(0deg)';
      isPayOpen = false;

      if (option === 'Cash + Points (Always Available)' || option === 'Points (Best Value Rewards)') {
        document.getElementById('pointsModal').classList.remove('d-none');
        document.getElementById('pointsModalOverlay').classList.remove('d-none');
      }
    });
    payList.appendChild(li);
  });

  let isPayOpen = false;

  payBtn.addEventListener('click', () => {
    isPayOpen = !isPayOpen;
    payList.style.display = isPayOpen ? 'block' : 'none';
    payChevron.style.transform = isPayOpen ? 'rotate(180deg)' : 'rotate(0deg)';
  });

  document.addEventListener('click', (e) => {
    if (!payBtn.contains(e.target)) {
      isPayOpen = false;
      payList.style.display = 'none';
      payChevron.style.transform = 'rotate(0deg)';
    }
  });
}


// Points Modal Close
document.getElementById('pointsModalClose').addEventListener('click', () => {
  document.getElementById('pointsModal').classList.add('d-none');
  document.getElementById('pointsModalOverlay').classList.add('d-none');
});

document.getElementById('pointsModalOverlay').addEventListener('click', () => {
  document.getElementById('pointsModal').classList.add('d-none');
  document.getElementById('pointsModalOverlay').classList.add('d-none');
});


// ── Hero Slider ──
(function () {
  const track      = document.getElementById('heroTrack');
  const dots       = document.querySelectorAll('#heroDots .hero-dot');
  const prev       = document.getElementById('heroPrev');
  const next       = document.getElementById('heroNext');
  const playPause  = document.getElementById('heroPlayPause');
  const ppIcon     = document.getElementById('heroPlayPauseIcon');
  const ringEl     = document.getElementById('heroRing');
  const total      = dots.length;
  const DURATION   = 5000;

  let current   = 0;
  let playing   = true;
  let startTime = null;
  let rafId     = null;

  const r = 16;
  const circ = 2 * Math.PI * r;
  ringEl.innerHTML = `
    <svg viewBox="0 0 38 38" xmlns="http://www.w3.org/2000/svg">
      <circle class="hero-ring-track" cx="19" cy="19" r="${r}"/>
      <circle class="hero-ring-progress" id="heroRingProgress"
        cx="19" cy="19" r="${r}"
        stroke-dasharray="${circ}"
        stroke-dashoffset="${circ}"/>
    </svg>`;
  const progress = document.getElementById('heroRingProgress');

  function goTo(index) {
    current = (index + total) % total;
    track.style.transform = `translateX(-${current * 100}%)`;
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
    cancelAnimationFrame(rafId);
    startTime = null;
    progress.style.strokeDashoffset = circ;
    if (playing) startRing();
  }

  function startRing() {
    startTime = performance.now();
    rafId = requestAnimationFrame(tickRing);
  }

  function tickRing(now) {
    if (!startTime) startTime = now;
    const elapsed = now - startTime;
    const fraction = Math.min(elapsed / DURATION, 1);
    progress.style.strokeDashoffset = circ * (1 - fraction);

    if (fraction < 1) {
      rafId = requestAnimationFrame(tickRing);
    } else {
      goTo(current + 1);
    }
  }

  function setPaused() {
    playing = false;
    cancelAnimationFrame(rafId);
     ppIcon.src = '../assets/carousel-play-icon.svg';   // ← your play image
  ppIcon.alt = 'Play';
  }

  function setPlaying() {
    playing = true;
    ppIcon.src = '../assets/pause.svg';  // ← your pause image
  ppIcon.alt = 'Pause';
    startRing();
  }

  playPause.addEventListener('click', () => {
    playing ? setPaused() : setPlaying();
  });

  prev.addEventListener('click', () => goTo(current - 1));
  next.addEventListener('click', () => goTo(current + 1));
  dots.forEach((d, i) => d.addEventListener('click', () => goTo(i)));

  setPlaying();
})();













(function () {

  const display   = document.getElementById('departDateDisplay');
  const panel     = document.getElementById('datePickerPanel');
  const closeBtn  = document.getElementById('dpClose');
  const cancelBtn = document.getElementById('dpCancel');
  const confirmBtn = document.getElementById('dpConfirm');
  const resetBtn  = document.getElementById('dpReset');
  const prevBtn   = document.getElementById('dpPrev');
  const nextBtn   = document.getElementById('dpNext');
  const minusBtn  = document.getElementById('dpMinus');
  const plusBtn   = document.getElementById('dpPlus');
  const daysVal   = document.getElementById('dpDaysVal');

  if (!display || !panel) return;

  // State
  let viewYear, viewMonth;    // left-month being shown
  let selectedDate = null;    // Date object
  let returnDays = 4;

  // Overlay element
  const overlay = document.createElement('div');
  overlay.className = 'dp-overlay d-none';
  document.body.appendChild(overlay);

  // ── Init to current month ──
  function initView() {
    const now = new Date();
    viewYear  = now.getFullYear();
    viewMonth = now.getMonth();
  }

  // ── Open ──
  function openPicker() {
    initView();
    render();
    panel.classList.remove('d-none');
    overlay.classList.remove('d-none');
  }

  // ── Close ──
  function closePicker() {
    panel.classList.add('d-none');
    overlay.classList.add('d-none');
  }

  // ── Month names ──
  const MONTHS = [
    'January','February','March','April','May','June',
    'July','August','September','October','November','December'
  ];

  // ── Render both months ──
  function render() {
    // Left month
    const leftYear  = viewYear;
    const leftMonth = viewMonth;
    document.getElementById('dpLeftLabel').textContent =
      MONTHS[leftMonth] + ' ' + leftYear;
    renderMonth('dpLeftDays', leftYear, leftMonth);

    // Right month = next
    let rightMonth = leftMonth + 1;
    let rightYear  = leftYear;
    if (rightMonth > 11) { rightMonth = 0; rightYear++; }
    document.getElementById('dpRightLabel').textContent =
      MONTHS[rightMonth] + ' ' + rightYear;
    renderMonth('dpRightDays', rightYear, rightMonth);
  }

  // ── Render one month grid ──
  function renderMonth(containerId, year, month) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';

    const today     = new Date();
    today.setHours(0, 0, 0, 0);

    const firstDay  = new Date(year, month, 1).getDay();  // 0=Sun
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // Empty leading cells
    for (let i = 0; i < firstDay; i++) {
      const empty = document.createElement('button');
      empty.className = 'dp-day dp-day-empty';
      empty.disabled = true;
      container.appendChild(empty);
    }

    // Day cells
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(year, month, d);
      date.setHours(0, 0, 0, 0);

      const btn = document.createElement('button');
      btn.className = 'dp-day';
      btn.textContent = d;

      const isPast = date < today;
      const isToday = date.getTime() === today.getTime();
      const isSelected = selectedDate &&
        date.getTime() === selectedDate.getTime();

      if (isPast)     btn.classList.add('dp-day-past');
      if (isToday)    btn.classList.add('dp-today');
      if (isSelected) btn.classList.add('dp-selected');

      if (!isPast) {
        btn.addEventListener('click', () => {
          selectedDate = date;
          render();
        });
      } else {
        btn.disabled = true;
      }

      container.appendChild(btn);
    }
  }

  // ── Nav ──
  prevBtn.addEventListener('click', () => {
    viewMonth--;
    if (viewMonth < 0) { viewMonth = 11; viewYear--; }
    render();
  });

  nextBtn.addEventListener('click', () => {
    viewMonth++;
    if (viewMonth > 11) { viewMonth = 0; viewYear++; }
    render();
  });

  // ── Reset ──
  resetBtn.addEventListener('click', () => {
    selectedDate = null;
    initView();
    render();
  });

  // ── Counter ──
  minusBtn.addEventListener('click', () => {
    if (returnDays > 1) { returnDays--; daysVal.textContent = returnDays; }
  });

  plusBtn.addEventListener('click', () => {
    returnDays++;
    daysVal.textContent = returnDays;
  });

  // ── Confirm ──
  confirmBtn.addEventListener('click', () => {
    if (selectedDate) {
      display.textContent = selectedDate.toLocaleDateString('en-US', {
        day: 'numeric', month: 'short', year: 'numeric'
      });
    }
    closePicker();
  });

  // ── Cancel / Close ──
  cancelBtn.addEventListener('click', closePicker);
  closeBtn.addEventListener('click', closePicker);
  overlay.addEventListener('click', closePicker);

  // ── Trigger ──
  display.addEventListener('click', openPicker);

})();









(function () {

  const display    = document.getElementById('returnDateDisplay');
  const panel      = document.getElementById('returnDatePickerPanel');
  const closeBtn   = document.getElementById('rdpClose');
  const cancelBtn  = document.getElementById('rdpCancel');
  const confirmBtn = document.getElementById('rdpConfirm');
  const resetBtn   = document.getElementById('rdpReset');
  const prevBtn    = document.getElementById('rdpPrev');
  const nextBtn    = document.getElementById('rdpNext');
  const minusBtn   = document.getElementById('rdpMinus');
  const plusBtn    = document.getElementById('rdpPlus');
  const daysVal    = document.getElementById('rdpDaysVal');

  if (!display || !panel) return;

  // State
  let viewYear, viewMonth;
  let selectedDate = null;
  let returnDays = 4;

  // Overlay
  const overlay = document.createElement('div');
  overlay.className = 'dp-overlay d-none';
  overlay.id = 'rdpOverlay';
  document.body.appendChild(overlay);

  const MONTHS = [
    'January','February','March','April','May','June',
    'July','August','September','October','November','December'
  ];

  function initView() {
    const now = new Date();
    viewYear  = now.getFullYear();
    viewMonth = now.getMonth();
  }

  function openPicker() {
    initView();
    render();
    panel.classList.remove('d-none');
    overlay.classList.remove('d-none');
  }

  function closePicker() {
    panel.classList.add('d-none');
    overlay.classList.add('d-none');
  }

  function render() {
    // Left month
    document.getElementById('rdpLeftLabel').textContent =
      MONTHS[viewMonth] + ' ' + viewYear;
    renderMonth('rdpLeftDays', viewYear, viewMonth);

    // Right month
    let rMonth = viewMonth + 1;
    let rYear  = viewYear;
    if (rMonth > 11) { rMonth = 0; rYear++; }
    document.getElementById('rdpRightLabel').textContent =
      MONTHS[rMonth] + ' ' + rYear;
    renderMonth('rdpRightDays', rYear, rMonth);
  }

  function renderMonth(containerId, year, month) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Get depart date if set — return must be after depart
    const departDisplay = document.getElementById('departDateDisplay');
    let minDate = today;
    if (departDisplay && departDisplay.textContent !== 'Select Date') {
      const parsed = new Date(departDisplay.textContent);
      if (!isNaN(parsed)) { minDate = parsed; }
    }

    const firstDay    = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // Empty leading cells
    for (let i = 0; i < firstDay; i++) {
      const empty = document.createElement('button');
      empty.className = 'dp-day dp-day-empty';
      empty.disabled = true;
      container.appendChild(empty);
    }

    // Day cells
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(year, month, d);
      date.setHours(0, 0, 0, 0);

      const btn = document.createElement('button');
      btn.className = 'dp-day';
      btn.textContent = d;

      const isPast     = date < minDate;
      const isToday    = date.getTime() === today.getTime();
      const isSelected = selectedDate &&
        date.getTime() === selectedDate.getTime();

      if (isPast)     btn.classList.add('dp-day-past');
      if (isToday)    btn.classList.add('dp-today');
      if (isSelected) btn.classList.add('dp-selected');

      if (!isPast) {
        btn.addEventListener('click', () => {
          selectedDate = date;
          render();
        });
      } else {
        btn.disabled = true;
      }

      container.appendChild(btn);
    }
  }

  // Nav
  prevBtn.addEventListener('click', () => {
    viewMonth--;
    if (viewMonth < 0) { viewMonth = 11; viewYear--; }
    render();
  });

  nextBtn.addEventListener('click', () => {
    viewMonth++;
    if (viewMonth > 11) { viewMonth = 0; viewYear++; }
    render();
  });

  // Reset
  resetBtn.addEventListener('click', () => {
    selectedDate = null;
    initView();
    render();
  });

  // Counter
  minusBtn.addEventListener('click', () => {
    if (returnDays > 1) { returnDays--; daysVal.textContent = returnDays; }
  });

  plusBtn.addEventListener('click', () => {
    returnDays++;
    daysVal.textContent = returnDays;
  });

  // Confirm
  confirmBtn.addEventListener('click', () => {
    if (selectedDate) {
      display.textContent = selectedDate.toLocaleDateString('en-US', {
        day: 'numeric', month: 'short', year: 'numeric'
      });
    }
    closePicker();
  });

  // Cancel / Close
  cancelBtn.addEventListener('click', closePicker);
  closeBtn.addEventListener('click', closePicker);
  overlay.addEventListener('click', closePicker);

  // Trigger
  display.addEventListener('click', openPicker);

})();







// ── PROMO CODE PANEL ──
const promoBtn     = document.getElementById('promoDropdownBtn');
const promoPanel   = document.getElementById('promoPanel');
const promoClose   = document.getElementById('promoPanelClose');
const promoChevron = document.getElementById('promoChevron');
const promoInput   = document.getElementById('promoInput');
const promoApply   = document.getElementById('promoApplyBtn');

// Open / close toggle
promoBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  const isOpen = !promoPanel.classList.contains('d-none');
  promoPanel.classList.toggle('d-none', isOpen);
  promoChevron.style.transform = isOpen ? 'rotate(0deg)' : 'rotate(180deg)';
});

// Close button inside panel
promoClose.addEventListener('click', () => {
  promoPanel.classList.add('d-none');
  promoChevron.style.transform = 'rotate(0deg)';
});

// Close when clicking outside
document.addEventListener('click', (e) => {
  if (!promoPanel.classList.contains('d-none') &&
      !promoPanel.contains(e.target) &&
      !promoBtn.contains(e.target)) {
    promoPanel.classList.add('d-none');
    promoChevron.style.transform = 'rotate(0deg)';
  }
});

// "Use Coupon" buttons — fill the input with the code
document.querySelectorAll('.promo-use-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    promoInput.value = btn.dataset.code;
    document.getElementById('promoDropdownLabel').textContent = btn.dataset.code;
    promoPanel.classList.add('d-none');
    promoChevron.style.transform = 'rotate(0deg)';
  });
});

// Apply button — manually typed code
promoApply.addEventListener('click', () => {
  const code = promoInput.value.trim();
  if (code) {
    document.getElementById('promoDropdownLabel').textContent = code;
    promoPanel.classList.add('d-none');
    promoChevron.style.transform = 'rotate(0deg)';
  }
});











// ── AIRPORT DATA ──
const airports = [
  { code:'AAL', city:'Aalborg, Denmark, DK',               name:'Aalborg Airport' },
  { code:'AAR', city:'Aarhus, Denmark, DK',                name:'Aarhus Airport' },
  { code:'ABZ', city:'Aberdeen, Scotland United Kingdom',  name:'Aberdeen International Airport' },
  { code:'ZXA', city:'Aberdeen, United Kingdom, GB',       name:'Aberdeen Railway Station' },
  { code:'AHB', city:'Abha, Saudi Arabia, SA',             name:'Abha Regional Airport' },
  { code:'ABJ', city:'Abidjan, Ivory Coast, CI',           name:'Port Bouet Airport' },
  { code:'AUH', city:'Abu Dhabi, United Arab Emirates, AE',name:'Abu Dhabi International Airport' },
  { code:'ABV', city:'Abuja, Nigeria, NG',                 name:'Nnamdi Azikiwe International Airport' },
  { code:'ACC', city:'Accra, Ghana, GH',                   name:'Kotoka International Airport' },
  { code:'ADD', city:'Addis Ababa, Ethiopia, ET',          name:'Addis Ababa Airport' },
  { code:'ADL', city:'Adelaide, Australia, AU',            name:'Adelaide International Airport' },
  { code:'NHR', city:'Afragola, Italy, IT',                name:'Napoli Afragola Rail Station' },
  { code:'AGA', city:'Agadir, Morocco, MA',                name:'Agadir–Al Massira Airport' },
  { code:'IXA', city:'Agartala, India, IN',                name:'Maharaja Bir Bikram Airport' },
  { code:'AGR', city:'Agra, India, IN',                    name:'Kheria Airport' },
  { code:'BQN', city:'Aguadilla, United States, US',       name:'Rafael Hernandez' },
  { code:'AMD', city:'Ahmedabad, India, IN',               name:'Sardar Vallabhbhai Patel International Airport' },
  { code:'CAK', city:'Akron, United States, US',           name:'Akron-Canton Airport' },
  { code:'DEL', city:'Delhi, India, IN',                   name:'Indira Gandhi International Airport' },
  { code:'BOM', city:'Mumbai, India, IN',                  name:'Chhatrapati Shivaji Maharaj International Airport' },
  { code:'BLR', city:'Bengaluru, India, IN',               name:'Kempegowda International Airport' },
  { code:'HYD', city:'Hyderabad, India, IN',               name:'Rajiv Gandhi International Airport' },
  { code:'MAA', city:'Chennai, India, IN',                 name:'Chennai International Airport' },
  { code:'CCU', city:'Kolkata, India, IN',                 name:'Netaji Subhash Chandra Bose International Airport' },
  { code:'LHR', city:'London, United Kingdom, GB',         name:'London Heathrow Airport' },
  { code:'JFK', city:'New York, United States, US',        name:'John F. Kennedy International Airport' },
  { code:'CDG', city:'Paris, France, FR',                  name:'Paris Charles de Gaulle Airport' },
  { code:'DXB', city:'Dubai, United Arab Emirates, AE',   name:'Dubai International Airport' },
  { code:'SIN', city:'Singapore, SG',                     name:'Singapore Changi Airport' },
  { code:'NRT', city:'Tokyo, Japan, JP',                   name:'Narita International Airport' },
  { code:'MEL', city:'Melbourne, Australia, AU',           name:'Melbourne Airport' },
  { code:'SYD', city:'Sydney, Australia, AU',              name:'Sydney Kingsford Smith Airport' },
  { code:'FRA', city:'Frankfurt, Germany, DE',             name:'Frankfurt Airport' },
  { code:'DOH', city:'Doha, Qatar, QA',                   name:'Hamad International Airport' },
  { code:'BKK', city:'Bangkok, Thailand, TH',             name:'Suvarnabhumi Airport' },
];

// ── STATE ──
let selectedFrom = null;
let selectedTo   = null;

// ── ELEMENTS ──
const fromDisplay = document.getElementById('fromDisplay');
const toDisplay   = document.getElementById('toDisplay');
const fromPanel   = document.getElementById('fromPanel');
const toPanel     = document.getElementById('toPanel');
const fromSearch  = document.getElementById('fromSearch');
const toSearch    = document.getElementById('toSearch');
const fromList    = document.getElementById('fromList');
const toList      = document.getElementById('toList');
const swapBtn     = document.getElementById('swapBtn');

// ── RENDER LIST ──
function renderAirports(listEl, query, targetType) {
  const q = query.toLowerCase();
  const filtered = airports.filter(a =>
    a.city.toLowerCase().includes(q) ||
    a.code.toLowerCase().includes(q) ||
    a.name.toLowerCase().includes(q)
  );

  listEl.innerHTML = '';

  if (filtered.length === 0) {
    listEl.innerHTML = '<li style="padding:16px;color:#888;font-size:0.85rem;">No results found</li>';
    return;
  }

  filtered.forEach(airport => {
    const li = document.createElement('li');
    li.className = 'airport-item';
    li.innerHTML = `
      <span class="airport-code">${airport.code}</span>
      <span class="airport-info">
        <span class="airport-city">${airport.city}</span>
        <span class="airport-name">${airport.name}</span>
      </span>
    `;
    li.addEventListener('click', () => {
      if (targetType === 'from') {
        selectedFrom = airport;
        fromDisplay.textContent = airport.code;
        fromDisplay.title = airport.city;
        fromPanel.classList.add('d-none');
      } else {
        selectedTo = airport;
        toDisplay.textContent = airport.code;
        toDisplay.title = airport.city;
        toPanel.classList.add('d-none');
      }
    });
    listEl.appendChild(li);
  });
}

// ── OPEN FROM ──
fromDisplay.addEventListener('click', (e) => {
  e.stopPropagation();
  toPanel.classList.add('d-none');
  fromPanel.classList.toggle('d-none');
  if (!fromPanel.classList.contains('d-none')) {
    renderAirports(fromList, '', 'from');
    fromSearch.value = '';
    fromSearch.focus();
  }
});

// ── OPEN TO ──
toDisplay.addEventListener('click', (e) => {
  e.stopPropagation();
  fromPanel.classList.add('d-none');
  toPanel.classList.toggle('d-none');
  if (!toPanel.classList.contains('d-none')) {
    renderAirports(toList, '', 'to');
    toSearch.value = '';
    toSearch.focus();
  }
});

// ── SEARCH FILTER ──
fromSearch.addEventListener('input', () => renderAirports(fromList, fromSearch.value, 'from'));
toSearch.addEventListener('input',   () => renderAirports(toList,   toSearch.value,   'to'));

// ── SWAP ──
swapBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  [selectedFrom, selectedTo] = [selectedTo, selectedFrom];
  fromDisplay.textContent = selectedFrom ? selectedFrom.code : 'FROM';
  toDisplay.textContent   = selectedTo   ? selectedTo.code   : 'TO';
});

// ── CLOSE ON OUTSIDE CLICK ──
document.addEventListener('click', () => {
  fromPanel.classList.add('d-none');
  toPanel.classList.add('d-none');
});

[fromPanel, toPanel].forEach(p => p.addEventListener('click', e => e.stopPropagation()));