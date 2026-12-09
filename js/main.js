/* ==========================================================================
   IronPulse Fitness — Main Interactive Controller
   Theme Switcher, Modals, Brochure Download (ecDownloadPlan),
   BMI & Calorie Calculator, Program Filters, Facility Video & Form Handlers
   ========================================================================== */

(function () {
  "use strict";

  const THEME_KEY = "ironpulse-theme";

  /* ------------------------------------------------------------------------
     1. Theme Management (Default Light Mode + Dark Mode Toggle)
     ------------------------------------------------------------------------ */
  function applyTheme(theme) {
    const resolved = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", resolved);
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      meta.setAttribute("content", resolved);
    }
    const btn = document.getElementById("themeToggle");
    if (btn) {
      const isDark = resolved === "dark";
      btn.setAttribute("aria-pressed", String(isDark));
      btn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
      btn.setAttribute("title", isDark ? "Switch to Light Mode" : "Switch to Dark Mode");
    }
  }

  function initTheme() {
    let saved = "light";
    try {
      const stored = localStorage.getItem(THEME_KEY);
      if (stored === "dark" || stored === "light") saved = stored;
    } catch (_) {}
    applyTheme(saved);

    const toggle = document.getElementById("themeToggle");
    if (toggle) {
      toggle.addEventListener("click", function () {
        const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
        const next = current === "dark" ? "light" : "dark";
        try {
          localStorage.setItem(THEME_KEY, next);
        } catch (_) {}
        applyTheme(next);
      });
    }

    window.addEventListener("storage", function (e) {
      if (e.key === THEME_KEY && (e.newValue === "dark" || e.newValue === "light")) {
        applyTheme(e.newValue);
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Toast Notification Helper (Accessible Status Region)
     ------------------------------------------------------------------------ */
  function showStatusToast(message) {
    let region = document.getElementById("ipToastRegion");
    if (!region) {
      region = document.createElement("div");
      region.id = "ipToastRegion";
      region.setAttribute("role", "status");
      region.setAttribute("aria-live", "polite");
      region.style.cssText =
        "position:fixed;bottom:24px;left:24px;z-index:2050;max-width:360px;";
      document.body.appendChild(region);
    }
    const toast = document.createElement("div");
    toast.className = "ip-card p-3 mb-2 d-flex align-items-start gap-2";
    toast.style.cssText =
      "border-left:4px solid var(--ip-accent);box-shadow:var(--ip-shadow-lg);";
    toast.innerHTML =
      '<i class="fas fa-check-circle text-primary mt-1" aria-hidden="true"></i>' +
      '<div class="small fw-semibold"></div>';
    toast.querySelector("div").textContent = message;
    region.appendChild(toast);
    setTimeout(function () {
      toast.remove();
    }, 4800);
  }

  /* ------------------------------------------------------------------------
     3. Workout & Fee Brochure Download (ecDownloadPlan)
     ------------------------------------------------------------------------ */
  const PROGRAM_PLANS = {
    all: {
      title: "IRONPULSE FITNESS KARACHI — COMPLETE 2026 WORKOUT & FEE BROCHURE",
      fee: "Starting Rs. 3,500/month (Quarterly Saver: 15% Off)",
      coach: "All Certified Coaches (Kamran, Sara, Zohaib, Daniyal)",
      split: [
        "Day 1 (Mon): Upper Strength & Push Mechanics (Bench, Overhead Press, Cable Flyes)",
        "Day 2 (Tue): Lower Power & Posterior Chain (Squat, Romanian Deadlift, Leg Press)",
        "Day 3 (Wed): HIIT Turf Conditioning & Core (Battle Ropes, Sleds, Assault Bike)",
        "Day 4 (Thu): Pull & Back Thickness (Weighted Pull-ups, Barbell Row, Face Pulls)",
        "Day 5 (Fri): Shoulders, Arms & Boxing Bag Rounds",
        "Day 6 (Sat): Functional CrossFit WOD / Mobility Recovery"
      ],
      diet: "Pakistani Macro Blueprint: Grilled Chicken/Beef Tikka, Boiled Eggs, Daal/Chana, Brown/Basmati Rice portioned to goal (2g/kg protein target)."
    },
    strength: {
      title: "STRENGTH & HYPERTROPHY TRAINING — WORKOUT & FEE PLAN",
      fee: "Rs. 3,500/month | Morning & Evening Gents Slots",
      coach: "Coach Kamran Sheikh (Head Strength & Bodybuilding Coach)",
      split: [
        "Day 1: Chest & Triceps (Incline Barbell Press, Hammer Strength Press, Dips)",
        "Day 2: Back & Biceps (Deadlifts, Lat Pulldown, T-Bar Row, EZ-Bar Curls)",
        "Day 3: Active Recovery + Core Stabilization",
        "Day 4: Quads, Hamstrings & Calves (Back Squat, Hack Squat, Leg Curl)",
        "Day 5: Delts & Arms Hypertrophy (Overhead Barbell Press, Lateral Raises)"
      ],
      diet: "Lean Bulk / Recomp Target: +250–350 kcal surplus, 1.8–2.2g protein/kg using chicken breast, eggs, yogurt, oats, and balanced desi meals."
    },
    hiit: {
      title: "FAT LOSS & HIIT CONDITIONING — WORKOUT & FEE PLAN",
      fee: "Rs. 4,000/month | High-Burn Metabolic Circuits",
      coach: "Coach Zohaib Khan (HIIT & CrossFit Lead)",
      split: [
        "Day 1: Battle Rope Intervals + Kettlebell Swings + Core EMOM",
        "Day 2: Full-Body Metabolic Resistance Circuit (40s Work / 20s Rest)",
        "Day 3: Treadmill Incline Sprints + Rower Conditioning",
        "Day 4: Lower-Body Conditioning + Box Jumps + Sled Push",
        "Day 5: 45-Min Torch Finisher & Mobility Flow"
      ],
      diet: "Fat Loss Blueprint: 400–500 kcal sustainable deficit, high-satiety salads, tandoori lean protein, zero sugary chai/beverages."
    },
    personal: {
      title: "1-ON-1 PERSONAL TRANSFORMATION — WORKOUT & FEE PLAN",
      fee: "Rs. 8,500/month | Dedicated Coach + Weekly Body Check-ins",
      coach: "Coach Kamran Sheikh / Coach Sara Mansoor",
      split: [
        "Week 1–2: Posture, Mobility & Baseline Strength Assessment",
        "Week 3–6: Progressive Overload Periodization Customized to Body Type",
        "Week 7–10: Metabolic Conditioning + Stubborn Fat Phase",
        "Week 11–12: Peak Definition, Deload & Sustainable Maintenance Plan"
      ],
      diet: "Custom Weekly Pakistani Meal Charts with WhatsApp check-ins, restaurant swap guide, and hydration tracking."
    },
    ladies: {
      title: "LADIES-ONLY FITNESS & AEROBICS — WORKOUT & FEE PLAN",
      fee: "Rs. 3,500/month | Private Ladies Hours: 11:00 AM – 4:00 PM",
      coach: "Coach Sara Mansoor (Ladies Fitness & Nutrition Specialist)",
      split: [
        "Day 1: Lower Body Toning, Glutes & Core Sculpt",
        "Day 2: High-Energy Aerobics, Step & Cardio Burn",
        "Day 3: Upper Body Posture, Light Resistance & Pilates",
        "Day 4: Belly Fat & Core Conditioning Circuit",
        "Day 5: Full-Body Dance Aerobics & Flexibility Stretch"
      ],
      diet: "PCOS-friendly & post-partum balanced nutrition using home-cooked Pakistani meals, iron-rich greens, and clean protein."
    },
    crossfit: {
      title: "CROSSFIT & FUNCTIONAL ATHLETIC ZONE — WORKOUT & FEE PLAN",
      fee: "Rs. 4,500/month | Turf, Olympic Lifting & WODs",
      coach: "Coach Zohaib Khan (HIIT & CrossFit Lead)",
      split: [
        "Day 1: Olympic Lift Technique (Clean & Press) + 15-Min AMRAP",
        "Day 2: Functional Core, Pull-Up Rig & Farmer Carries",
        "Day 3: Heavy Sled Pushes, Tire Flips & Plyometrics",
        "Day 4: Kettlebell Complex + Rowing Threshold Intervals",
        "Day 5: Partner Hero WOD & Deep Mobility Recovery"
      ],
      diet: "Performance Fueling: Complex carbs pre-session (oats/banana/roti) + fast recovery protein post-WOD."
    },
    boxing: {
      title: "BOXING, MMA & CORE CONDITIONING — WORKOUT & FEE PLAN",
      fee: "Rs. 4,500/month | Heavy Bags, Padwork & Footwork",
      coach: "Coach Daniyal Tariq (Boxing & Athletic Conditioning)",
      split: [
        "Day 1: Stance, Jab-Cross Mechanics, Heavy Bag Rounds (6x3 min)",
        "Day 2: Focus Mitt Combos, Slipping & Defensive Footwork",
        "Day 3: MMA Conditioning, Shadowboxing & Rotational Core Power",
        "Day 4: Speed Bag, Jump Rope Intervals & Shoulder Endurance",
        "Day 5: Technical Pad Sparring Drills & Core Armor"
      ],
      diet: "Combat Athlete Hydration & Weight-Class Nutrition: Lean carbs, electrolyte balance, and crisp recovery meals."
    }
  };

  window.ecDownloadPlan = function (programKey) {
    const key = programKey && PROGRAM_PLANS[programKey] ? programKey : "all";
    const plan = PROGRAM_PLANS[key];
    const lines = [
      "======================================================================",
      plan.title,
      "======================================================================",
      "Club Location : Main Club, Sector Z-4, Gulshan-e-Maymar, Karachi",
      "Trial / Help  : +92 300 1234567 | info@ironpulsefitness.pk",
      "Program Fee   : " + plan.fee,
      "Lead Coach    : " + plan.coach,
      "",
      "----------------------------------------------------------------------",
      "2026 CLUB TIMINGS & SLOTS",
      "----------------------------------------------------------------------",
      "  * Morning Gents Slot    : 06:00 AM – 11:00 AM (Rs. 3,500/mo)",
      "  * Ladies Exclusive Slot : 11:00 AM – 04:00 PM (Rs. 3,500/mo, Private Floor)",
      "  * Evening Gents Slot    : 04:00 PM – 12:00 AM (Rs. 4,000/mo)",
      "  * Quarterly Saver Pass  : 3 Months Access — 15% Off (Rs. 9,000–10,200)",
      "",
      "----------------------------------------------------------------------",
      "WEEKLY TRAINING BLUEPRINT",
      "----------------------------------------------------------------------",
      ...plan.split.map(function (item) {
        return "  - " + item;
      }),
      "",
      "----------------------------------------------------------------------",
      "NUTRITION & DIET GUIDANCE",
      "----------------------------------------------------------------------",
      "  " + plan.diet,
      "",
      "======================================================================",
      "Book your FREE 3-Day Trial Pass at https://ironpulsefitness.pk",
      "Walk in: Main Club, Sector Z-4, Gulshan-e-Maymar, Karachi",
      "======================================================================"
    ];

    const blob = new Blob([lines.join("\r\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "IronPulse-Fitness-" + key + "-Workout-Brochure-2026.txt";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1500);

    showStatusToast("Downloaded IronPulse Workout & Fee Brochure (" + key.toUpperCase() + ").");
    return false;
  };

  /* ------------------------------------------------------------------------
     4. Ensure #modalBookDemo & #modalFeatureDetail Exist on Every Page
     ------------------------------------------------------------------------ */
  function ensureGlobalModals() {
    if (!document.getElementById("modalBookDemo")) {
      const demoWrap = document.createElement("div");
      demoWrap.innerHTML =
        '<div class="modal fade" id="modalBookDemo" tabindex="-1" aria-labelledby="modalBookDemoLabel" aria-hidden="true">' +
        '  <div class="modal-dialog modal-dialog-centered">' +
        '    <div class="modal-content">' +
        '      <div class="modal-header px-4 pt-4 pb-3">' +
        '        <div>' +
        '          <span class="ip-kicker mb-2">3-Day Complimentary Access</span>' +
        '          <h2 class="modal-title h4 mb-0" id="modalBookDemoLabel">Claim Your Free Trial Pass</h2>' +
        '        </div>' +
        '        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close modal"></button>' +
        '      </div>' +
        '      <form id="demoBookingForm" novalidate>' +
        '        <div class="modal-body px-4 py-3">' +
        '          <p class="small ip-muted mb-3">Visit <strong>Main Club, Sector Z-4, Gulshan-e-Maymar, Karachi</strong> or call <strong>+92 300 1234567</strong> for instant pass activation.</p>' +
        '          <div class="mb-3">' +
        '            <label for="demoFullName" class="form-label">Full Name <span aria-hidden="true">*</span></label>' +
        '            <input type="text" class="form-control" id="demoFullName" name="fullName" placeholder="Enter your full name" autocomplete="name" required>' +
        '          </div>' +
        '          <div class="mb-3">' +
        '            <label for="demoPhone" class="form-label">Mobile / WhatsApp <span aria-hidden="true">*</span></label>' +
        '            <input type="tel" class="form-control" id="demoPhone" name="phone" placeholder="03XX-XXXXXXX" autocomplete="tel" inputmode="tel" required>' +
        '          </div>' +
        '          <div class="row g-3">' +
        '            <div class="col-md-6">' +
        '              <label for="demoSlot" class="form-label">Preferred Batch Slot</label>' +
        '              <select class="form-select" id="demoSlot" name="slot">' +
        '                <option value="Morning Gents (6 AM - 11 AM)">Morning Gents (6 AM – 11 AM)</option>' +
        '                <option value="Ladies Exclusive (11 AM - 4 PM)">Ladies Exclusive (11 AM – 4 PM)</option>' +
        '                <option value="Evening Gents (4 PM - 12 AM)">Evening Gents (4 PM – 12 AM)</option>' +
        '                <option value="Quarterly Saver Pass (15% Off)">Quarterly Saver Pass (15% Off)</option>' +
        '              </select>' +
        '            </div>' +
        '            <div class="col-md-6">' +
        '              <label for="demoProgram" class="form-label">Training Program</label>' +
        '              <select class="form-select" id="demoProgram" name="program">' +
        '                <option value="Strength & Hypertrophy Training">Strength &amp; Hypertrophy</option>' +
        '                <option value="Fat Loss & HIIT Conditioning">Fat Loss &amp; HIIT</option>' +
        '                <option value="1-on-1 Personal Transformation">1-on-1 Transformation</option>' +
        '                <option value="Ladies-Only Fitness & Aerobics">Ladies Fitness &amp; Aerobics</option>' +
        '                <option value="CrossFit & Functional Athletic Zone">CrossFit &amp; Functional</option>' +
        '                <option value="Boxing, MMA & Core Conditioning">Boxing, MMA &amp; Core</option>' +
        '              </select>' +
        '            </div>' +
        '          </div>' +
        '          <div id="demoFormStatus" class="mt-3 d-none" role="status" aria-live="polite"></div>' +
        '        </div>' +
        '        <div class="modal-footer px-4 pb-4 pt-2">' +
        '          <button type="button" class="btn btn-ip-ghost" data-bs-dismiss="modal">Close</button>' +
        '          <button type="submit" class="btn btn-primary px-4">Confirm Free Trial Pass <i class="fas fa-arrow-right"></i></button>' +
        '        </div>' +
        '      </form>' +
        '    </div>' +
        '  </div>' +
        '</div>';
      document.body.appendChild(demoWrap.firstElementChild);
    }

    if (!document.getElementById("modalFeatureDetail")) {
      const featWrap = document.createElement("div");
      featWrap.innerHTML =
        '<div class="modal fade" id="modalFeatureDetail" tabindex="-1" aria-labelledby="featureModalTitle" aria-hidden="true">' +
        '  <div class="modal-dialog modal-dialog-centered">' +
        '    <div class="modal-content">' +
        '      <div class="modal-header px-4 pt-4 pb-3">' +
        '        <div>' +
        '          <span id="featureModalBadge" class="ip-kicker mb-2">Club Standard</span>' +
        '          <h2 class="modal-title h4 mb-0" id="featureModalTitle">Feature Detail</h2>' +
        '        </div>' +
        '        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close modal"></button>' +
        '      </div>' +
        '      <div class="modal-body px-4 py-3">' +
        '        <p id="featureModalBody" class="mb-3"></p>' +
        '        <ul id="featureModalList" class="list-unstyled mb-0 d-grid gap-2"></ul>' +
        '      </div>' +
        '      <div class="modal-footer px-4 pb-4 pt-2">' +
        '        <button type="button" class="btn btn-ip-ghost" data-bs-dismiss="modal">Close</button>' +
        '        <button type="button" class="btn btn-primary" data-bs-dismiss="modal" data-bs-toggle="modal" data-bs-target="#modalBookDemo">Claim Free Trial Pass</button>' +
        '      </div>' +
        '    </div>' +
        '  </div>' +
        '</div>';
      document.body.appendChild(featWrap.firstElementChild);
    }

    // Bind Demo Form Validation & Pre-selection
    const demoModalEl = document.getElementById("modalBookDemo");
    const demoForm = document.getElementById("demoBookingForm");
    if (demoModalEl) {
      demoModalEl.addEventListener("show.bs.modal", function (event) {
        const trigger = event.relatedTarget;
        const statusEl = document.getElementById("demoFormStatus");
        if (statusEl) {
          statusEl.className = "mt-3 d-none";
          statusEl.textContent = "";
        }
        if (trigger) {
          const slot = trigger.getAttribute("data-slot");
          const prog = trigger.getAttribute("data-program");
          if (slot && document.getElementById("demoSlot")) {
            document.getElementById("demoSlot").value = slot;
          }
          if (prog && document.getElementById("demoProgram")) {
            document.getElementById("demoProgram").value = prog;
          }
        }
      });
    }

    if (demoForm) {
      demoForm.addEventListener("submit", function (e) {
        e.preventDefault();
        const nameInput = document.getElementById("demoFullName");
        const phoneInput = document.getElementById("demoPhone");
        const slotInput = document.getElementById("demoSlot");
        const progInput = document.getElementById("demoProgram");
        const statusEl = document.getElementById("demoFormStatus");

        const nameVal = nameInput.value.trim();
        const phoneVal = phoneInput.value.trim();

        nameInput.removeAttribute("aria-invalid");
        phoneInput.removeAttribute("aria-invalid");

        if (nameVal.length < 2) {
          nameInput.setAttribute("aria-invalid", "true");
          nameInput.focus();
          statusEl.className = "alert alert-danger mt-3 mb-0 py-2 px-3 small";
          statusEl.textContent = "Please enter your full name to reserve your trial pass.";
          return;
        }
        if (phoneVal.length < 7) {
          phoneInput.setAttribute("aria-invalid", "true");
          phoneInput.focus();
          statusEl.className = "alert alert-danger mt-3 mb-0 py-2 px-3 small";
          statusEl.textContent = "Please enter a valid mobile number (e.g., 03XX-XXXXXXX).";
          return;
        }

        const code = "IPF-" + Math.floor(1000 + Math.random() * 9000);
        statusEl.className = "alert alert-success mt-3 mb-0 py-2 px-3 small";
        statusEl.innerHTML =
          '<strong>Trial Pass Reserved (' + code + ')!</strong> Welcome, <strong></strong>. ' +
          "Show this pass code at reception (Main Club, Sector Z-4, Gulshan-e-Maymar) for your <strong>" +
          slotInput.value + "</strong> — <strong>" + progInput.value + "</strong> session. Front desk: +92 300 1234567.";
        statusEl.querySelector("strong:nth-of-type(2)").textContent = nameVal;
        demoForm.reset();
      });
    }
  }

  /* ------------------------------------------------------------------------
     5. Interactive 4 Top Feature Cards Modal Content
     ------------------------------------------------------------------------ */
  const FEATURE_DETAILS = {
    coaches: {
      badge: "NSCA & ACE Certified",
      title: "Certified Strength & Transformation Coaches",
      body: "Every floor shift at IronPulse Fitness is supervised by credentialed Pakistani coaches who correct form, manage load progression, and track measurable benchmarks every 4 weeks.",
      points: [
        "15+ certified coaches covering hypertrophy, fat loss, boxing, and ladies fitness",
        "Dedicated posture screening & injury-safe form cues on day one",
        "Structured 12-week progress logs for every transformation client"
      ]
    },
    machines: {
      badge: "Commercial Grade Floor",
      title: "Imported Strength Racks & Plate-Loaded Machines",
      body: "Built around heavy-duty competition power racks, calibrated Olympic barbells, Hammer-style plate-loaded leverage machines, dumbbells up to 60 kg, and commercial cardio consoles.",
      points: [
        "10+ power racks, deadlift platforms & calibrated bumper plates",
        "Isolateral Hammer-style chest, back & leg press stations",
        "Turf sled track, battle ropes, kettlebells & heavy boxing bags"
      ]
    },
    diet: {
      badge: "Tailored Pakistani Nutrition",
      title: "Custom Macro & Pakistani Meal Plans",
      body: "No bland imported diets you quit after three days. We build realistic meal schedules around ghar ka khana — chicken tikka, daal, eggs, oats, roti, and rice portions calibrated to your calories.",
      points: [
        "Fat-loss, lean muscle bulk & PCOS-friendly nutrition plans",
        "Exact daily protein, carb, and healthy-fat macro targets",
        "Bi-weekly InBody/waist check-ins to adjust calories smoothly"
      ]
    },
    ladies: {
      badge: "100% Private Floor Hours",
      title: "Separate Ladies Exclusive Training Slot (11 AM – 4 PM)",
      body: "From 11:00 AM to 4:00 PM daily (Mon–Sat), the entire IronPulse Fitness facility is strictly reserved for female members with female coaching led by Coach Sara Mansoor.",
      points: [
        "Female-only floor staff, coaching & climate-controlled studio",
        "Group aerobics, glute/core toning, strength racks & cardio zone",
        "Private changing lockers and supportive women-only community"
      ]
    }
  };

  function initFeatureCards() {
    const cards = document.querySelectorAll("[data-feature-key]");
    if (!cards.length) return;
    cards.forEach(function (card) {
      card.addEventListener("click", function () {
        const key = card.getAttribute("data-feature-key");
        const data = FEATURE_DETAILS[key];
        if (!data) return;
        document.getElementById("featureModalBadge").textContent = data.badge;
        document.getElementById("featureModalTitle").textContent = data.title;
        document.getElementById("featureModalBody").textContent = data.body;
        const listEl = document.getElementById("featureModalList");
        listEl.innerHTML = "";
        data.points.forEach(function (pt) {
          const li = document.createElement("li");
          li.className = "d-flex align-items-start gap-2 small";
          li.innerHTML = '<i class="fas fa-check-circle text-primary mt-1" aria-hidden="true"></i><span></span>';
          li.querySelector("span").textContent = pt;
          listEl.appendChild(li);
        });
        const modalEl = document.getElementById("modalFeatureDetail");
        const modal = bootstrap.Modal.getInstance(modalEl) || new bootstrap.Modal(modalEl);
        modal.show();
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Training Facility & Workout Video Zone Switcher
     ------------------------------------------------------------------------ */
  function initVideoShowcase() {
    const videoEl = document.getElementById("facilityTourVideo");
    const captionEl = document.getElementById("facilityVideoCaption");
    const buttons = document.querySelectorAll("[data-video-src]");
    if (!videoEl || !buttons.length) return;

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        buttons.forEach(function (b) {
          b.classList.remove("active");
          b.setAttribute("aria-pressed", "false");
        });
        btn.classList.add("active");
        btn.setAttribute("aria-pressed", "true");

        const src = btn.getAttribute("data-video-src");
        const poster = btn.getAttribute("data-video-poster");
        const title = btn.getAttribute("data-video-title");
        if (poster) videoEl.poster = poster;
        if (src) {
          videoEl.src = src;
          videoEl.load();
          videoEl.play().catch(function () {});
        }
        if (captionEl && title) captionEl.textContent = title;
      });
    });

    // Respect prefers-reduced-motion on any autoplay videos
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (rm.matches && videoEl.hasAttribute("autoplay")) {
      videoEl.removeAttribute("autoplay");
      videoEl.pause();
    }
  }

  /* ------------------------------------------------------------------------
     7. Program Filter Tabs (index.html & courses.html)
     ------------------------------------------------------------------------ */
  function initProgramFilters() {
    const buttons = document.querySelectorAll("[data-program-filter]");
    const cards = document.querySelectorAll("[data-program-cat]");
    if (!buttons.length || !cards.length) return;

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const filter = btn.getAttribute("data-program-filter");
        buttons.forEach(function (b) {
          b.classList.remove("active");
          b.setAttribute("aria-pressed", "false");
        });
        btn.classList.add("active");
        btn.setAttribute("aria-pressed", "true");

        cards.forEach(function (item) {
          const cat = item.getAttribute("data-program-cat") || "";
          if (filter === "all" || cat.indexOf(filter) !== -1) {
            item.classList.remove("d-none");
            const progCard = item.querySelector(".ip-reveal");
            if (progCard) progCard.classList.add("is-visible");
          } else {
            item.classList.add("d-none");
          }
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     8. Interactive BMI & Daily Calorie Calculator
     ------------------------------------------------------------------------ */
  function initBmiCalculator() {
    const form = document.getElementById("bmiCalculatorForm");
    if (!form) return;

    const heightInput = document.getElementById("bmiHeight");
    const weightInput = document.getElementById("bmiWeight");
    const goalSelect = document.getElementById("bmiGoal");
    const activitySelect = document.getElementById("bmiActivity");

    const bmiScoreEl = document.getElementById("bmiScoreValue");
    const bmiCatEl = document.getElementById("bmiCategoryBadge");
    const bmiCalEl = document.getElementById("bmiCaloriesValue");
    const bmiRecEl = document.getElementById("bmiRecommendedProgram");
    const bmiPointerEl = document.getElementById("bmiMeterPointer");
    const macroP = document.getElementById("macroProtein");
    const macroC = document.getElementById("macroCarbs");
    const macroF = document.getElementById("macroFats");
    const trialBtn = document.getElementById("bmiBookTrialBtn");

    function compute() {
      const h = parseFloat(heightInput.value);
      const w = parseFloat(weightInput.value);
      const goal = goalSelect.value;
      const factor = activitySelect ? parseFloat(activitySelect.value) : 1.45;

      if (!h || !w || h < 100 || h > 240 || w < 30 || w > 250) {
        return;
      }

      const meters = h / 100;
      const bmi = w / (meters * meters);
      const bmiFixed = bmi.toFixed(1);

      let cat = "Healthy Weight";
      let icon = "fa-check-circle";
      let recProg = "Strength & Hypertrophy Training";
      if (bmi < 18.5) {
        cat = "Underweight";
        icon = "fa-arrow-up";
        recProg = "Strength & Hypertrophy Training";
      } else if (bmi < 25) {
        cat = "Healthy Weight";
        icon = "fa-check-circle";
      } else if (bmi < 30) {
        cat = "Overweight";
        icon = "fa-exclamation-circle";
      } else {
        cat = "High Body Mass";
        icon = "fa-fire";
      }

      // Practical athletic maintenance estimate (kcal/kg baseline * activity)
      const maintenance = Math.round(w * 22.5 * factor);
      let targetCal = maintenance;
      let proteinG = Math.round(w * 1.9);
      let fatG = Math.round((maintenance * 0.25) / 9);

      if (goal === "fat-loss") {
        targetCal = Math.max(1450, maintenance - 450);
        proteinG = Math.round(w * 2.0);
        fatG = Math.round((targetCal * 0.25) / 9);
        recProg = "Fat Loss & HIIT Conditioning";
      } else if (goal === "muscle-gain") {
        targetCal = maintenance + 350;
        proteinG = Math.round(w * 2.1);
        fatG = Math.round((targetCal * 0.24) / 9);
        recProg = "Strength & Hypertrophy Training";
      } else {
        recProg = "CrossFit & Functional Athletic Zone";
      }

      const carbG = Math.max(80, Math.round((targetCal - (proteinG * 4 + fatG * 9)) / 4));

      bmiScoreEl.textContent = bmiFixed;
      bmiCatEl.innerHTML = '<i class="fas ' + icon + ' me-1" aria-hidden="true"></i>' + cat;
      bmiCalEl.textContent = targetCal.toLocaleString() + " kcal / day";
      bmiRecEl.textContent = recProg;
      if (macroP) macroP.textContent = proteinG + "g";
      if (macroC) macroC.textContent = carbG + "g";
      if (macroF) macroF.textContent = fatG + "g";

      if (bmiPointerEl) {
        const pct = Math.min(96, Math.max(4, ((bmi - 15) / (36 - 15)) * 100));
        bmiPointerEl.style.left = pct.toFixed(1) + "%";
      }
      if (trialBtn) {
        trialBtn.setAttribute("data-program", recProg);
      }
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      compute();
    });
    [heightInput, weightInput, goalSelect, activitySelect].forEach(function (el) {
      if (el) el.addEventListener("input", compute);
      if (el) el.addEventListener("change", compute);
    });
    compute();
  }

  /* ------------------------------------------------------------------------
     9. Contact & Member Portal Forms
     ------------------------------------------------------------------------ */
  function initForms() {
    const contactForm = document.getElementById("contactForm");
    if (contactForm) {
      contactForm.addEventListener("submit", function (e) {
        e.preventDefault();
        const name = document.getElementById("contactName");
        const phone = document.getElementById("contactPhone");
        const message = document.getElementById("contactMessage");
        const status = document.getElementById("contactStatus");
        if (!name || !phone || !message || !status) return;

        if (name.value.trim().length < 2) {
          name.focus();
          status.className = "alert alert-danger mt-3 mb-0";
          status.textContent = "Please enter your full name.";
          return;
        }
        if (phone.value.trim().length < 7) {
          phone.focus();
          status.className = "alert alert-danger mt-3 mb-0";
          status.textContent = "Please enter your phone number (e.g., 03XX-XXXXXXX).";
          return;
        }
        if (message.value.trim().length < 5) {
          message.focus();
          status.className = "alert alert-danger mt-3 mb-0";
          status.textContent = "Please write a brief message or goal inquiry.";
          return;
        }
        status.className = "alert alert-success mt-3 mb-0";
        status.textContent =
          "Inquiry received! Our front desk at Sector Z-4, Gulshan-e-Maymar will contact you shortly on " +
          phone.value.trim() + ".";
        contactForm.reset();
      });
    }

    const newsletterForms = document.querySelectorAll(".ip-newsletter-form");
    newsletterForms.forEach(function (nf) {
      nf.addEventListener("submit", function (e) {
        e.preventDefault();
        const input = nf.querySelector('input[type="email"]');
        if (input && input.value.trim()) {
          showStatusToast("Subscribed to IronPulse Fitness workout & offer updates.");
          nf.reset();
        }
      });
    });

    const portalLoginForm = document.getElementById("memberLoginForm");
    if (portalLoginForm) {
      portalLoginForm.addEventListener("submit", function (e) {
        e.preventDefault();
        const status = document.getElementById("loginStatus");
        const emailEl = document.getElementById("loginEmail");
        if (status && emailEl) {
          status.className = "alert alert-success mt-3 mb-0 small";
          status.textContent =
            "Signed in preview for " + emailEl.value.trim() + ". Visit front desk at Sector Z-4 to link your biometric RFID tag.";
        }
      });
    }

    const portalTrialForm = document.getElementById("memberTrialForm");
    if (portalTrialForm) {
      portalTrialForm.addEventListener("submit", function (e) {
        e.preventDefault();
        const status = document.getElementById("trialPageStatus");
        const nameEl = document.getElementById("trialName");
        if (status && nameEl) {
          const code = "IPF-" + Math.floor(1000 + Math.random() * 9000);
          status.className = "alert alert-success mt-3 mb-0 small";
          status.textContent =
            "3-Day Free Trial Pass (" + code + ") issued for " + nameEl.value.trim() + "! Show this at reception (+92 300 1234567).";
          portalTrialForm.reset();
        }
      });
    }

    const pwdToggle = document.getElementById("toggleLoginPassword");
    const pwdInput = document.getElementById("loginPassword");
    if (pwdToggle && pwdInput) {
      pwdToggle.addEventListener("click", function () {
        const show = pwdInput.type === "password";
        pwdInput.type = show ? "text" : "password";
        pwdToggle.setAttribute("aria-pressed", String(show));
        pwdToggle.setAttribute("aria-label", show ? "Hide password" : "Show password");
        pwdToggle.innerHTML = show
          ? '<i class="fas fa-eye-slash" aria-hidden="true"></i>'
          : '<i class="fas fa-eye" aria-hidden="true"></i>';
      });
    }
  }

  /* ------------------------------------------------------------------------
     10. Interactive Equipment Zone Modal (about.html)
     ------------------------------------------------------------------------ */
  const ZONE_DETAILS = {
    iron: {
      badge: "3,400 sq ft • Main Ground Floor",
      title: "Iron & Hypertrophy Floor",
      area: "3,400 sq ft climate-controlled rubberized lifting floor",
      trainer: "Supervised by Coach Kamran Sheikh & Floor Assistants",
      machines: [
        "10 Commercial Power Racks & Olympic Deadlift Platforms",
        "Calibrated Rubber Bumper Plates & Competition Barbells",
        "Complete Urethane Dumbbell Run (2 kg to 60 kg)",
        "Hammer-Style Plate-Loaded Chest Press, Iso-Row & Leg Press",
        "Dual-Stack Cable Crossover & Smith Machine Stations"
      ]
    },
    turf: {
      badge: "2,100 sq ft • Functional Turf",
      title: "Turf, HIIT & CrossFit Zone",
      area: "2,100 sq ft shock-absorbing sprint turf & rig deck",
      trainer: "Led by Coach Zohaib Khan (HIIT & CrossFit Lead)",
      machines: [
        "20-Meter Marked Turf Track with Heavy Prowler Sleds",
        "Multi-Bay Pull-Up Rig, Gymnastics Rings & Plyo Boxes",
        "Battle Ropes, Cast-Iron Kettlebells (8–32 kg) & Wall Balls",
        "Concept-Style Air Bikes, Rowing Ergs & Commercial Treadmills",
        "Mobility Mats & Foam Rolling Recovery Corner"
      ]
    },
    combat: {
      badge: "1,800 sq ft • Dedicated Mezzanine",
      title: "Combat & Private Ladies Studio",
      area: "1,800 sq ft padded studio + heavy bag rig",
      trainer: "Coach Sara Mansoor (11 AM–4 PM Ladies) & Coach Daniyal Tariq (Evening Boxing)",
      machines: [
        "6 Heavy Leather Punching Bags, Speed Bag & Double-End Bag",
        "Focus Mitts, Kick Shields, Hand-Wrap Station & Jump Ropes",
        "Full-Length Mirrors & Padded Grappling / Aerobics Flooring",
        "Private Ladies-Only Access 11:00 AM – 4:00 PM Daily (Mon–Sat)",
        "Step Risers, Resistance Bands & Pilates Core Equipment"
      ]
    }
  };

  function initZoneEquipmentModal() {
    const triggers = document.querySelectorAll("[data-zone-key]");
    if (!triggers.length) return;

    if (!document.getElementById("modalZoneEquipment")) {
      const wrap = document.createElement("div");
      wrap.innerHTML =
        '<div class="modal fade" id="modalZoneEquipment" tabindex="-1" aria-labelledby="zoneModalTitle" aria-hidden="true">' +
        '  <div class="modal-dialog modal-dialog-centered">' +
        '    <div class="modal-content">' +
        '      <div class="modal-header px-4 pt-4 pb-3">' +
        '        <div>' +
        '          <span id="zoneModalBadge" class="ip-kicker mb-2">Training Zone</span>' +
        '          <h2 class="modal-title h4 mb-0" id="zoneModalTitle">Zone Equipment</h2>' +
        '        </div>' +
        '        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close modal"></button>' +
        '      </div>' +
        '      <div class="modal-body px-4 py-3">' +
        '        <div class="ip-card p-3 mb-3" style="background-color:var(--ip-surface);">' +
        '          <div class="small mb-1"><strong class="ip-heading">Floor Area:</strong> <span id="zoneModalArea"></span></div>' +
        '          <div class="small mb-0"><strong class="ip-heading">Trainer Support:</strong> <span id="zoneModalTrainer"></span></div>' +
        '        </div>' +
        '        <h3 class="h6 text-uppercase mb-2">Machines &amp; Equipment Inventory</h3>' +
        '        <ul id="zoneModalMachines" class="list-unstyled d-grid gap-2 mb-0"></ul>' +
        '      </div>' +
        '      <div class="modal-footer px-4 pb-4 pt-2">' +
        '        <button type="button" class="btn btn-ip-ghost" data-bs-dismiss="modal">Close</button>' +
        '        <button type="button" class="btn btn-primary" data-bs-dismiss="modal" data-bs-toggle="modal" data-bs-target="#modalBookDemo">Claim Free Trial <i class="fas fa-arrow-right" aria-hidden="true"></i></button>' +
        '      </div>' +
        '    </div>' +
        '  </div>' +
        '</div>';
      document.body.appendChild(wrap.firstElementChild);
    }

    triggers.forEach(function (el) {
      el.addEventListener("click", function () {
        const key = el.getAttribute("data-zone-key");
        const data = ZONE_DETAILS[key];
        if (!data) return;

        document.getElementById("zoneModalBadge").textContent = data.badge;
        document.getElementById("zoneModalTitle").textContent = data.title;
        document.getElementById("zoneModalArea").textContent = data.area;
        document.getElementById("zoneModalTrainer").textContent = data.trainer;

        const list = document.getElementById("zoneModalMachines");
        list.innerHTML = "";
        data.machines.forEach(function (item) {
          const li = document.createElement("li");
          li.className = "d-flex align-items-start gap-2 small";
          li.innerHTML = '<i class="fas fa-check-circle text-primary mt-1" aria-hidden="true"></i><span></span>';
          li.querySelector("span").textContent = item;
          list.appendChild(li);
        });

        const modalEl = document.getElementById("modalZoneEquipment");
        const modal = bootstrap.Modal.getInstance(modalEl) || new bootstrap.Modal(modalEl);
        modal.show();
      });
    });
  }

  /* ------------------------------------------------------------------------
     11. Smooth Scroll-Reveal Observer Across Every Page
     ------------------------------------------------------------------------ */
  function initScrollReveal() {
    const selectors = [
      ".ip-feature-card",
      ".ip-stats-strip",
      ".ip-video-frame",
      ".ip-program-card",
      ".ip-bmi-card",
      ".ip-table-wrapper",
      ".ip-trainer-card",
      ".ip-testimonial-card",
      ".ip-zone-card",
      ".ip-sitemap-card",
      "main .ip-card"
    ];
    const targets = Array.from(document.querySelectorAll(selectors.join(","))).filter(function (el, idx, arr) {
      return arr.indexOf(el) === idx && !el.closest(".modal");
    });
    if (!targets.length) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion || typeof IntersectionObserver !== "function") {
      targets.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }

    const vh = window.innerHeight || 900;
    const observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        obs.unobserve(entry.target);
      });
    }, {
      threshold: 0.08,
      rootMargin: "0px 0px -30px 0px"
    });

    targets.forEach(function (el, index) {
      el.classList.add("ip-reveal");
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.92) {
        el.classList.add("is-visible");
      } else {
        el.style.transitionDelay = ((index % 4) * 75) + "ms";
        observer.observe(el);
      }
    });
  }

  /* ------------------------------------------------------------------------
     12. Carousel & Back-To-Top Initialization
     ------------------------------------------------------------------------ */
  function initVendorPlugins() {
    if (typeof window.WOW === "function") {
      new window.WOW().init();
    }

    if (window.jQuery && typeof window.jQuery.fn.owlCarousel === "function") {
      const $ = window.jQuery;
      if ($(".ip-hero-carousel").length) {
        $(".ip-hero-carousel").owlCarousel({
          autoplay: true,
          autoplayTimeout: 6500,
          smartSpeed: 900,
          items: 1,
          dots: false,
          loop: true,
          nav: true,
          navText: [
            '<i class="bi bi-chevron-left" aria-hidden="true"></i><span class="visually-hidden">Previous slide</span>',
            '<i class="bi bi-chevron-right" aria-hidden="true"></i><span class="visually-hidden">Next slide</span>'
          ]
        });
      }
    }

    const backTop = document.querySelector(".back-to-top");
    if (backTop) {
      window.addEventListener("scroll", function () {
        backTop.style.display = window.scrollY > 320 ? "inline-flex" : "none";
      }, { passive: true });
      backTop.addEventListener("click", function (e) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    initTheme();
    ensureGlobalModals();
    initFeatureCards();
    initZoneEquipmentModal();
    initVideoShowcase();
    initProgramFilters();
    initBmiCalculator();
    initForms();
    initVendorPlugins();
    initScrollReveal();
  });
})();
