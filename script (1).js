/* ==========================================================================
   Delhi Heritage Trail - script.js
   Web Designing capstone (DCSE0152), Team 15, NIET Greater Noida

   One script is loaded by all five pages. Each feature first checks that the
   elements it needs exist on the current page and does nothing otherwise, so
   no page runs code it does not need.

   Features
   - every page : menu button, dark mode, back-to-top button
   - index      : place of the day
   - monuments  : table search, UNESCO filter, sortable columns, age column,
                  visit planner
   - gallery    : photo viewer (arrow keys and Esc)
   - festivals  : search box, Republic Day countdown
   - contact    : field-by-field validation, character counter, saved draft,
                  enquiry saved in the browser (no server in this project)
   ========================================================================== */

(function () {
  "use strict";

  /* ---------- small helpers ---------- */

  // Find one element / all elements
  const $ = (selector, root) => (root || document).querySelector(selector);
  const $$ = (selector, root) => Array.from((root || document).querySelectorAll(selector));

  // Create an element. Special keys: "text" sets textContent, "class" sets className.
  function make(tag, attrs) {
    const el = document.createElement(tag);
    const a = attrs || {};
    Object.keys(a).forEach(key => {
      if (key === "text") el.textContent = a[key];
      else if (key === "class") el.className = a[key];
      else el.setAttribute(key, a[key]);
    });
    return el;
  }

  // localStorage that never throws (private windows or blocked storage)
  const store = {
    get(key, fallback) {
      try {
        const raw = window.localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (err) {
        return fallback;
      }
    },
    set(key, value) {
      try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (err) { /* ignore */ }
    },
    remove(key) {
      try { window.localStorage.removeItem(key); } catch (err) { /* ignore */ }
    }
  };

  // "YYYY-MM-DD" for today in the visitor's own time zone
  function todayAsText() {
    const d = new Date();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + mm + "-" + dd;
  }

  /* ======================================================================
     EVERY PAGE
     ====================================================================== */

  function initNavigation() {
    const nav = $("header nav");
    if (!nav) return;
    nav.classList.add("js-nav");

    // Menu button (only visible on small screens - see CSS above)
    const menuBtn = make("button", { type: "button", class: "menu-btn", text: "☰ Menu", "aria-expanded": "false" });
    nav.insertBefore(menuBtn, nav.firstChild);
    menuBtn.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });

    // Dark mode switch placed in the header
    const header = $("header");
    const darkBtn = make("button", { type: "button", id: "darkBtn", "aria-pressed": "false" });
    darkBtn.style.cssText = "margin:10px 0 0;background:rgba(255,255,255,.18)";
    header.appendChild(darkBtn);

    function applyTheme(isDark) {
      document.body.classList.toggle("dark", isDark);
      darkBtn.textContent = isDark ? "☀ Light mode" : "☾ Dark mode";
      darkBtn.setAttribute("aria-pressed", String(isDark));
    }
    applyTheme(store.get("dht-dark", false));
    darkBtn.addEventListener("click", () => {
      const isDark = !document.body.classList.contains("dark");
      applyTheme(isDark);
      store.set("dht-dark", isDark);
    });
  }

  function initBackToTop() {
    const btn = make("button", { type: "button", id: "toTop", "aria-label": "Back to top", text: "↑ Top", hidden: "" });
    document.body.appendChild(btn);

    function toggle() { btn.hidden = window.scrollY < 300; }
    window.addEventListener("scroll", toggle, { passive: true });
    toggle();

    btn.addEventListener("click", () => {
      const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      const heading = $("header h1");
      if (heading) { heading.setAttribute("tabindex", "-1"); heading.focus({ preventScroll: true }); }
    });
  }

  /* ======================================================================
     HOME PAGE - place of the day
     ====================================================================== */

  function initPlaceOfDay() {
    const list = $(".places");
    if (!list) return;
    const cards = $$(".card", list);
    if (cards.length === 0) return;

    const now = new Date();
    const startOfYear = new Date(now.getFullYear(), 0, 0);
    const dayNumber = Math.floor((now - startOfYear) / 86400000);   // 1..366
    const pick = cards[dayNumber % cards.length];
    pick.classList.add("today");

    const dt = $("dt", pick);
    const dd = $("dd", pick);
    const note = make("p", { class: "potd" });
    const strong = make("strong", { text: dt ? dt.textContent : "" });
    note.appendChild(document.createTextNode("Place of the day: "));
    note.appendChild(strong);
    note.appendChild(document.createTextNode(dd ? " – " + dd.textContent : ""));
    list.parentNode.insertBefore(note, list);
  }

  /* ======================================================================
     MONUMENTS PAGE - table tools and visit planner
     ====================================================================== */

  function initTable() {
    const wrap = $(".tw");
    const table = wrap && $("table", wrap);
    if (!table) return;

    const body = $("tbody", table);
    const headRow = $("thead tr", table);
    const rows = $$("tr", body);

    // Age column: this year minus the first year in the Period column
    const thisYear = new Date().getFullYear();
    headRow.appendChild(make("th", { scope: "col", text: "Age (years)" }));
    rows.forEach(row => {
      const match = row.cells[2].textContent.match(/\d{4}/);
      const start = match ? parseInt(match[0], 10) : NaN;
      row.dataset.start = isNaN(start) ? "" : String(start);
      row.dataset.age = isNaN(start) ? "" : String(thisYear - start);
      row.appendChild(make("td", { text: isNaN(start) ? "-" : "about " + (thisYear - start) }));
    });

    // Search box, filter and status line
    const controls = make("div", { class: "controls" });

    const searchP = make("p");
    searchP.appendChild(make("label", { for: "tableSearch", text: "Search the table" }));
    const search = make("input", { type: "search", id: "tableSearch", placeholder: "e.g. Mughal or Mehrauli", autocomplete: "off" });
    searchP.appendChild(search);

    const filterP = make("p");
    filterP.appendChild(make("label", { for: "statusFilter", text: "Heritage status" }));
    const filter = make("select", { id: "statusFilter" });
    [["all", "All monuments"], ["unesco", "UNESCO World Heritage Sites"], ["other", "Other protected places"]].forEach(pair => {
      filter.appendChild(make("option", { value: pair[0], text: pair[1] }));
    });
    filterP.appendChild(filter);

    const status = make("p", { class: "js-status", id: "tableStatus", "aria-live": "polite" });
    controls.appendChild(searchP);
    controls.appendChild(filterP);
    controls.appendChild(status);
    wrap.parentNode.insertBefore(controls, wrap);

    function applyFilter() {
      const query = search.value.trim().toLowerCase();
      const choice = filter.value;
      let shown = 0;
      rows.forEach(row => {
        const isUnesco = /unesco/i.test(row.cells[4].textContent);
        const matchesText = query === "" || row.textContent.toLowerCase().indexOf(query) !== -1;
        let matchesStatus = true;
        if (choice === "unesco") matchesStatus = isUnesco;
        else if (choice === "other") matchesStatus = !isUnesco;
        const visible = matchesText && matchesStatus;
        row.hidden = !visible;
        if (visible) shown++;
      });
      status.textContent = shown === 0
        ? "No monuments match. Try a shorter word or reset the filter."
        : "Showing " + shown + " of " + rows.length + " monuments.";
    }
    search.addEventListener("input", applyFilter);
    filter.addEventListener("change", applyFilter);
    applyFilter();

    // Sortable columns: Period (index 2) and Age (index 5) sort as numbers
    const heads = Array.from(headRow.cells);
    heads.forEach((th, index) => {
      const label = th.textContent;
      th.textContent = "";
      const button = make("button", { type: "button", class: "sort" });
      button.textContent = label;
      th.appendChild(button);
      th.setAttribute("aria-sort", "none");

      button.addEventListener("click", () => {
        const direction = th.getAttribute("aria-sort") === "ascending" ? "descending" : "ascending";
        const numeric = index === 2 || index === 5;
        const factor = direction === "ascending" ? 1 : -1;

        const sorted = rows.slice().sort((a, b) => {
          if (numeric) {
            const key = index === 2 ? "start" : "age";
            const x = a.dataset[key] === "" ? Infinity : Number(a.dataset[key]);
            const y = b.dataset[key] === "" ? Infinity : Number(b.dataset[key]);
            return (x - y) * factor;
          }
          const x = (index === 0 ? a.cells[0] : a.cells[index]).textContent.trim().toLowerCase();
          const y = (index === 0 ? b.cells[0] : b.cells[index]).textContent.trim().toLowerCase();
          return x.localeCompare(y) * factor;
        });
        sorted.forEach(row => body.appendChild(row));

        heads.forEach(other => other.setAttribute("aria-sort", "none"));
        th.setAttribute("aria-sort", direction);
      });
    });
  }

  function initPlanner() {
    const wrap = $(".tw");
    if (!wrap || !$("table", wrap)) return;
    const PLACES = ["Red Fort (Lal Qila)", "Qutb Minar", "National War Memorial", "Akshardham Temple", "India Gate", "Lotus Temple"];
    const PLACES_PER_DAY = 3;                       // comfortable number of sights in one day

    function estimateDays(count) { return Math.ceil(count / PLACES_PER_DAY); }

    const box = make("section", { class: "planner", id: "planner" });
    box.appendChild(make("h3", { text: "Plan your visit" }));
    box.appendChild(make("p", { text: "Tick the places you want to see." }));
    const boxes = PLACES.map(name => {
      const label = make("label");
      const input = make("input", { type: "checkbox", value: name });
      label.appendChild(input);
      label.appendChild(document.createTextNode(" " + name));
      box.appendChild(label);
      return input;
    });
    const result = make("p", { class: "js-status", "aria-live": "polite" });
    box.appendChild(result);
    wrap.insertAdjacentElement("afterend", box);

    function update() {
      let count = 0;
      boxes.forEach(b => { if (b.checked) count++; });          // loop over the ticks
      if (count === 0) {
        result.textContent = "Select at least one place to get an estimate.";
      } else if (count === 1) {
        result.textContent = "1 place selected: about 1 day at " + PLACES_PER_DAY + " places a day.";
      } else {
        const days = estimateDays(count);
        result.textContent = count + " places selected: about " + days + " day" + (days === 1 ? "" : "s") + " at " + PLACES_PER_DAY + " places a day.";
      }
    }
    boxes.forEach(b => b.addEventListener("change", update));
    update();
  }

  /* ======================================================================
     GALLERY PAGE - photo viewer
     ====================================================================== */

  function initGallery() {
    const figures = $$(".gallery figure");
    if (figures.length === 0) return;

    const items = figures.map(fig => {
      const img = $("img", fig);
      const cap = $("figcaption", fig);
      return {
        fig: fig,
        src: img ? img.getAttribute("src") : "",
        alt: img ? img.getAttribute("alt") || "" : "",
        name: cap ? cap.textContent : ""
      };
    });

    // Build the viewer once and keep it hidden until a photo is chosen
    const viewer = make("div", { class: "viewer", role: "dialog", "aria-modal": "true", "aria-label": "Photo viewer", hidden: "" });
    const box = make("div", { class: "viewer-box" });
    const closeBtn = make("button", { type: "button", class: "viewer-close", text: "Close (Esc)" });
    const prevBtn = make("button", { type: "button", class: "viewer-prev", text: "‹ Previous", "aria-label": "Previous photo" });
    const nextBtn = make("button", { type: "button", class: "viewer-next", text: "Next ›", "aria-label": "Next photo" });
    const photo = make("img", { class: "viewer-photo", alt: "Selected photo" });
    const missing = make("div", { class: "viewer-missing" });
    const caption = make("p", { class: "viewer-caption", "aria-live": "polite" });
    const nav = make("div", { class: "viewer-nav" });
    nav.appendChild(prevBtn);
    nav.appendChild(nextBtn);
    box.appendChild(closeBtn);
    box.appendChild(photo);
    box.appendChild(missing);
    box.appendChild(caption);
    box.appendChild(nav);
    viewer.appendChild(box);
    document.body.appendChild(viewer);

    let current = 0;
    let opener = null;

    photo.addEventListener("error", () => {         // photo file not uploaded yet: show the name instead
      photo.style.display = "none";
      missing.style.display = "grid";
    });

    function show(index) {
      current = (index + items.length) % items.length;
      const item = items[current];
      photo.style.display = "";
      missing.style.display = "none";
      missing.textContent = item.name;
      photo.alt = item.alt;
      photo.src = item.src;
      caption.textContent = item.name + " (" + (current + 1) + " of " + items.length + ")";
    }

    function open(index) {
      opener = document.activeElement;
      show(index);
      viewer.hidden = false;
      document.body.classList.add("no-scroll");
      closeBtn.focus();
    }

    function close() {
      viewer.hidden = true;
      document.body.classList.remove("no-scroll");
      if (opener && opener.focus) opener.focus();
    }

    items.forEach((item, index) => {
      item.fig.setAttribute("tabindex", "0");
      item.fig.setAttribute("role", "button");
      item.fig.setAttribute("aria-label", "Open photo: " + item.name);
      item.fig.classList.add("clickable");
      item.fig.addEventListener("click", () => open(index));
      item.fig.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(index); }
      });
    });

    closeBtn.addEventListener("click", close);
    prevBtn.addEventListener("click", () => show(current - 1));
    nextBtn.addEventListener("click", () => show(current + 1));
    viewer.addEventListener("click", e => { if (e.target === viewer) close(); });

    document.addEventListener("keydown", e => {
      if (viewer.hidden) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") show(current + 1);
      else if (e.key === "ArrowLeft") show(current - 1);
      else if (e.key === "Tab") {                    // keep focus inside the viewer
        const stops = [closeBtn, prevBtn, nextBtn];
        const at = stops.indexOf(document.activeElement);
        e.preventDefault();
        const next = e.shiftKey ? (at <= 0 ? stops.length - 1 : at - 1) : (at + 1) % stops.length;
        stops[next].focus();
      }
    });
  }

  /* ======================================================================
     FESTIVALS PAGE - search and Republic Day countdown
     ====================================================================== */

  function initFestivals() {
    const list = $(".fest");
    if (!list) return;
    const cards = $$(".card", list);

    // Days until the next 26 January
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let target = new Date(now.getFullYear(), 0, 26);
    if (target < today) target = new Date(now.getFullYear() + 1, 0, 26);
    const days = Math.round((target - today) / 86400000);

    const countdown = make("p", { class: "countdown", id: "countdown" });
    if (days === 0) {
      countdown.textContent = "Republic Day is today. Happy Republic Day!";
    } else {
      countdown.textContent = "Republic Day (26 January) is in " + days + " day" + (days === 1 ? "" : "s") + ".";
    }

    const searchP = make("p");
    searchP.appendChild(make("label", { for: "festSearch", text: "Search festivals" }));
    searchP.appendChild(make("input", { type: "search", id: "festSearch", placeholder: "e.g. Holi, lamps, parade", autocomplete: "off" }));
    const status = make("p", { class: "js-status", "aria-live": "polite" });

    list.parentNode.insertBefore(countdown, list);
    list.parentNode.insertBefore(searchP, list);
    list.parentNode.insertBefore(status, list);

    const search = $("#festSearch");
    function applySearch() {
      const query = search.value.trim().toLowerCase();
      let shown = 0;
      cards.forEach(card => {
        const visible = query === "" || card.textContent.toLowerCase().indexOf(query) !== -1;
        card.hidden = !visible;
        if (visible) shown++;
      });
      if (query === "") status.textContent = "";
      else if (shown === 0) status.textContent = "No festival matches “" + search.value.trim() + "”.";
      else status.textContent = shown + " festival" + (shown === 1 ? "" : "s") + " found.";
    }
    search.addEventListener("input", applySearch);
  }

  /* ======================================================================
     CONTACT PAGE - validation, counter, saved draft
     ====================================================================== */

  function initContactForm() {
    const form = $("form");
    if (!form || !form.elements.msg) return;
    form.setAttribute("novalidate", "");            // our own messages replace the browser's pop-ups

    const fields = {
      name: form.elements.name,
      email: form.elements.email,
      phone: form.elements.phone,
      visit: form.elements.visit,
      date: form.elements.date,
      msg: form.elements.msg,
      consent: form.elements.consent
    };
    const todayText = todayAsText();

    // One small rule per field: each returns an error message, or "" when the value is fine
    const rules = {
      name() {
        const v = fields.name.value.trim();
        if (!v) return "Please enter your full name.";
        if (v.length < 3) return "Enter your full name (at least 3 characters).";
        if (!/^[A-Za-zऀ-ॿ][A-Za-zऀ-ॿ .'-]*$/.test(v)) return "Use letters only in your name.";
        return "";
      },
      email() {
        const v = fields.email.value.trim();
        if (!v) return "Please enter your email.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return "Enter a valid email like name@example.com.";
        return "";
      },
      phone() {
        const v = fields.phone.value.replace(/[\s-]/g, "").replace(/^(\+91|0)/, "");
        if (!v) return "";                                   // phone is optional
        if (!/^[6-9]\d{9}$/.test(v)) return "Enter a 10-digit Indian mobile number.";
        return "";
      },
      visit() {
        return fields.visit.value ? "" : "Please choose a visit type.";
      },
      date() {
        const v = fields.date.value;
        if (v && v < todayText) return "Please choose today or a future date.";
        return "";
      },
      msg() {
        const v = fields.msg.value.trim();
        if (!v) return "Please write your message.";
        if (v.length < 10) return "Message must be at least 10 characters.";
        return "";
      },
      consent() {
        return fields.consent.checked ? "" : "Please tick the box to agree.";
      }
    };

    // Summary alert at the top of the form
    const alertBox = make("div", { class: "alert", role: "alert", hidden: "" });
    form.insertBefore(alertBox, form.firstChild);

    function showAlert(kind, text) {
      alertBox.className = "alert " + kind;
      alertBox.textContent = text;
      alertBox.hidden = false;
    }

    // Show or clear the message under one field
    function showError(field, text) {
      const holder = field.closest("p");
      let note = $(".error", holder);
      if (!note) {
        note = make("span", { class: "error", id: field.id + "-error" });
        holder.appendChild(note);
      }
      note.textContent = text;
      if (text) {
        field.classList.add("invalid");
        field.setAttribute("aria-invalid", "true");
        field.setAttribute("aria-describedby", note.id);
      } else {
        field.classList.remove("invalid");
        field.removeAttribute("aria-invalid");
        field.removeAttribute("aria-describedby");
      }
    }

    // Run every rule with a loop and return how many fields need fixing
    function validateForm() {
      let count = 0;
      Object.keys(rules).forEach(id => {
        const text = rules[id]();
        showError(fields[id], text);
        if (text !== "") count++;
      });
      return count;
    }

    // Reserve the space for every error line now, so the page does not jump when a message appears
    Object.keys(fields).forEach(id => showError(fields[id], ""));

    // Check a field as soon as the visitor leaves it
    Object.keys(rules).forEach(id => {
      const field = fields[id];
      const eventName = (field.type === "checkbox" || field.tagName === "SELECT") ? "change" : "blur";
      field.addEventListener(eventName, () => showError(field, rules[id]()));
      field.addEventListener("input", () => {            // clear an old message once the value becomes valid
        if (field.classList.contains("invalid") && rules[id]() === "") showError(field, "");
      });
    });

    // Live character counter under the message box
    const counter = make("small", { class: "counter", id: "msg-count" });
    fields.msg.closest("p").appendChild(counter);
    function updateCounter() {
      const n = fields.msg.value.trim().length;
      counter.textContent = n + " character" + (n === 1 ? "" : "s") + (n < 10 ? " (at least 10 needed)" : "");
      counter.classList.toggle("ok", n >= 10);
    }
    fields.msg.addEventListener("input", updateCounter);

    // Saved draft: keep what was typed until the enquiry is sent
    const DRAFT_KEY = "dht-draft";
    const draftIds = ["name", "email", "phone", "visit", "date", "msg"];

    function saveDraft() {
      const draft = {};
      draftIds.forEach(id => { draft[id] = fields[id].value; });
      draft.consent = fields.consent.checked;
      store.set(DRAFT_KEY, draft);
    }
    function restoreDraft() {
      const draft = store.get(DRAFT_KEY, null);
      if (!draft) return;
      draftIds.forEach(id => { if (typeof draft[id] === "string") fields[id].value = draft[id]; });
      fields.consent.checked = draft.consent === true;
    }
    form.addEventListener("input", saveDraft);
    form.addEventListener("change", saveDraft);
    restoreDraft();
    updateCounter();

    // Submit: validate, then save the enquiry in the browser
    form.addEventListener("submit", e => {
      e.preventDefault();
      const problems = validateForm();

      if (problems > 0) {
        showAlert("error", "Please fix " + problems + " field" + (problems === 1 ? "" : "s") + " before sending.");
        const firstBad = $(".invalid", form);
        if (firstBad) firstBad.focus();
        return;
      }

      const record = {
        name: fields.name.value.trim(),
        email: fields.email.value.trim(),
        phone: fields.phone.value.trim(),
        visit: fields.visit.value,
        date: fields.date.value,
        msg: fields.msg.value.trim(),
        savedAt: new Date().toISOString()
      };
      const saved = store.get("dht-enquiries", []);
      saved.push(record);
      store.set("dht-enquiries", saved);

      form.reset();
      store.remove(DRAFT_KEY);
      Object.keys(rules).forEach(id => showError(fields[id], ""));
      updateCounter();
      showAlert("success", "Thank you, " + record.name + ". Your enquiry is ready to send.");
    });
  }

  /* ======================================================================
     START
     ====================================================================== */

  // Each feature runs on its own, so one failing feature can never stop the others
  function safely(feature) {
    try { feature(); } catch (err) { if (window.console) console.warn("Feature skipped:", err); }
  }

  function start() {
    safely(initNavigation);
    safely(initBackToTop);
    safely(initPlaceOfDay);
    safely(initTable);
    safely(initPlanner);
    safely(initGallery);
    safely(initFestivals);
    safely(initContactForm);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
