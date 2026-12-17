(function () {
  var LANG_KEY = "cisc3017-lang-v2";
  var CHECK_KEY = "cisc3017-checks-v1";

  /* 1. Language Toggle (Default: Traditional Chinese 'zh', supports ?lang=en / ?lang=zh) */
  function applyLang(lang) {
    if (lang !== "en") lang = "zh";
    document.body.classList.remove("lang-en", "lang-zh");
    document.body.classList.add(lang === "zh" ? "lang-zh" : "lang-en");
    document.documentElement.lang = lang === "zh" ? "zh-Hant" : "en";
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
    document.querySelectorAll("[data-lang]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-lang") === lang ? "true" : "false");
    });
    if (typeof window.recalcQuPath === "function") window.recalcQuPath();
    if (typeof window.recalcCM === "function") window.recalcCM();
  }

  document.addEventListener("click", function (event) {
    var btn = event.target.closest("[data-lang]");
    if (btn) {
      applyLang(btn.getAttribute("data-lang"));
      return;
    }
  });

  var urlLang = new URLSearchParams(window.location.search).get("lang");
  var savedLang = "zh";
  if (urlLang === "en" || urlLang === "zh") {
    savedLang = urlLang;
  } else {
    try { savedLang = localStorage.getItem(LANG_KEY) || "zh"; } catch (e) {}
  }
  applyLang(savedLang);

  /* 2. Image Lightbox */
  var lb = document.createElement("div");
  lb.className = "lightbox";
  lb.setAttribute("role", "dialog");
  lb.setAttribute("aria-modal", "true");
  lb.innerHTML =
    '<button type="button" class="lightbox-close" aria-label="Close">✕ ESC</button>' +
    '<img alt="">' +
    '<div class="lightbox-cap"></div>';
  document.body.appendChild(lb);

  var lbImg = lb.querySelector("img");
  var lbCap = lb.querySelector(".lightbox-cap");
  function closeLb() { lb.classList.remove("open"); }

  lb.querySelector(".lightbox-close").addEventListener("click", closeLb);
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeLb(); });

  document.querySelectorAll("figure img").forEach(function (img) {
    img.addEventListener("click", function () {
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      var fig = img.closest("figure");
      var cap = fig ? fig.querySelector("figcaption") : null;
      var isZh = document.body.classList.contains("lang-zh");
      var capText = "";
      if (cap) {
        var span = cap.querySelector(isZh ? ".zh" : ".en");
        capText = span ? span.textContent.trim() : cap.textContent.trim();
      }
      lbCap.textContent = capText || img.alt;
      lb.classList.add("open");
    });
  });

  /* 3. Copy-to-Clipboard Buttons */
  document.querySelectorAll("[data-copy-target]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var targetId = btn.getAttribute("data-copy-target");
      var el = document.getElementById(targetId);
      if (!el) return;
      var isZh = document.body.classList.contains("lang-zh");
      var visibleSpan = el.querySelector(isZh ? ".zh" : ".en");
      var text = visibleSpan ? visibleSpan.innerText : el.innerText;
      navigator.clipboard.writeText(text.trim()).then(function () {
        var orig = btn.innerHTML;
        btn.textContent = isZh ? "✓ 已複製" : "✓ Copied";
        setTimeout(function () { btn.innerHTML = orig; }, 1600);
      });
    });
  });

  /* 4. Interactive Checklists (Persisted in localStorage) */
  var checks = {};
  try { checks = JSON.parse(localStorage.getItem(CHECK_KEY) || "{}"); } catch (e) {}

  function updateProgress() {
    var boxes = document.querySelectorAll("input[type='checkbox'][data-check-id]");
    if (!boxes.length) return;
    var done = 0;
    boxes.forEach(function (b) { if (b.checked) done++; });
    var pct = Math.round((done / boxes.length) * 100);
    document.querySelectorAll("[data-progress-fill]").forEach(function (el) {
      el.style.width = pct + "%";
    });
    document.querySelectorAll("[data-progress-text]").forEach(function (el) {
      el.textContent = done + " / " + boxes.length + " (" + pct + "%)";
    });
  }

  document.querySelectorAll("input[type='checkbox'][data-check-id]").forEach(function (box) {
    var id = box.getAttribute("data-check-id");
    box.checked = !!checks[id];
    box.addEventListener("change", function () {
      checks[id] = box.checked;
      try { localStorage.setItem(CHECK_KEY, JSON.stringify(checks)); } catch (e) {}
      updateProgress();
    });
  });
  updateProgress();

  /* 5. Active TOC ScrollSpy */
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll(".toc a[href^='#']"));
  var sections = tocLinks
    .map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); })
    .filter(Boolean);

  function updateScrollSpy() {
    if (!sections.length) return;
    var y = window.scrollY + 120;
    var current = sections[0];
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].offsetTop <= y) current = sections[i];
    }
    tocLinks.forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("href") === "#" + current.id);
    });
  }
  window.addEventListener("scroll", updateScrollSpy, { passive: true });
  updateScrollSpy();

  /* 6. Back-to-top button */
  var topBtn = document.createElement("button");
  topBtn.className = "back-top";
  topBtn.type = "button";
  topBtn.setAttribute("aria-label", "Back to top");
  topBtn.textContent = "↑";
  topBtn.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
  document.body.appendChild(topBtn);
  window.addEventListener("scroll", function () {
    topBtn.classList.toggle("show", window.scrollY > 420);
  }, { passive: true });

  /* 7. Exercise 5 Interactive Confusion Matrix & Metric Calculator */
  var cmBox = document.getElementById("cm-calculator");
  if (cmBox) {
    window.recalcCM = function () {
      var tn = Math.max(0, Number(document.getElementById("cm-tn").value) || 0);
      var fp = Math.max(0, Number(document.getElementById("cm-fp").value) || 0);
      var fn = Math.max(0, Number(document.getElementById("cm-fn").value) || 0);
      var tp = Math.max(0, Number(document.getElementById("cm-tp").value) || 0);
      var total = tn + fp + fn + tp;
      if (total === 0) return;

      var acc = (tp + tn) / total;
      var maj = Math.max(tn + fp, fn + tp) / total;
      var rec1 = (tp + fn) ? tp / (tp + fn) : 0;
      var rec0 = (tn + fp) ? tn / (tn + fp) : 0;
      var prec1 = (tp + fp) ? tp / (tp + fp) : 0;
      var f1 = (prec1 + rec1) ? (2 * prec1 * rec1) / (prec1 + rec1) : 0;
      var pe = (((tn + fp) * (tn + fn)) + ((fn + tp) * (fp + tp))) / (total * total);
      var kappa = (1 - pe) ? (acc - pe) / (1 - pe) : 0;

      document.getElementById("cm-acc").textContent = (acc * 100).toFixed(1) + "%";
      document.getElementById("cm-maj").textContent = (maj * 100).toFixed(1) + "%";
      document.getElementById("cm-kappa").textContent = kappa.toFixed(3);
      document.getElementById("cm-rec1").textContent = (rec1 * 100).toFixed(1) + "%";
      document.getElementById("cm-prec1").textContent = (prec1 * 100).toFixed(1) + "%";
      document.getElementById("cm-f1").textContent = f1.toFixed(3);

      var isZh = document.body.classList.contains("lang-zh");
      var liftPP = ((acc - maj) * 100).toFixed(1);
      var noteEl = document.getElementById("cm-summary");
      if (isZh) {
        noteEl.textContent =
          "總樣本 " + total + " 筆。永遠猜多數類可達 " + (maj * 100).toFixed(1) + "%，本模型準確率 " +
          (acc * 100).toFixed(1) + "%（高出基線 " + (liftPP >= 0 ? "+" : "") + liftPP + " 個百分點，Kappa = " +
          kappa.toFixed(3) + "）。注意：有 " + fn + " 位實際患病者被誤判為健康（類別 1 召回率 " +
          (rec1 * 100).toFixed(1) + "%，類別 0 召回率 " + (rec0 * 100).toFixed(1) + "%）。";
      } else {
        noteEl.textContent =
          "Total n=" + total + ". Majority baseline is " + (maj * 100).toFixed(1) + "%; model accuracy is " +
          (acc * 100).toFixed(1) + "% (" + (liftPP >= 0 ? "+" : "") + liftPP + " pp over baseline, Kappa = " +
          kappa.toFixed(3) + "). Crucially, " + fn + " diseased cases were missed as healthy (Class 1 recall " +
          (rec1 * 100).toFixed(1) + "%, Class 0 recall " + (rec0 * 100).toFixed(1) + "%).";
      }
    };

    cmBox.querySelectorAll("input").forEach(function (inp) {
      inp.addEventListener("input", window.recalcCM);
    });
    cmBox.querySelectorAll("[data-cm-preset]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var vals = btn.getAttribute("data-cm-preset").split(",");
        document.getElementById("cm-tn").value = vals[0];
        document.getElementById("cm-fp").value = vals[1];
        document.getElementById("cm-fn").value = vals[2];
        document.getElementById("cm-tp").value = vals[3];
        window.recalcCM();
      });
    });
    window.recalcCM();
  }

  /* 8. Exercise 6 Interactive QuPath Concentric-Ring Ratio Calculator */
  var qpBox = document.getElementById("qupath-calculator");
  if (qpBox) {
    var PRESETS = {
      rt:  { name: "Random Tree (classifier_RT)",     cc: [7498, 15733, 19076, 20642], ic: [949, 3432, 25943, 58464] },
      ann: { name: "Neural Network (classifier_ANN)", cc: [11653, 31355, 34494, 39262], ic: [275, 3051, 43297, 87202] },
      knn: { name: "K Nearest NGB (classifier_KNN)",  cc: [11482, 30305, 32865, 36926], ic: [486, 4101, 44926, 89518] }
    };

    window.recalcQuPath = function () {
      var ccZ = [0, 1, 2, 3].map(function (i) { return Math.max(0, Number(document.getElementById("qp-cc-" + i).value) || 0); });
      var icZ = [0, 1, 2, 3].map(function (i) { return Math.max(0, Number(document.getElementById("qp-ic-" + i).value) || 0); });

      var ccR = [ccZ[0], ccZ[1] - ccZ[0], ccZ[2] - ccZ[1], ccZ[3] - ccZ[2]];
      var icR = [icZ[0], icZ[1] - icZ[0], icZ[2] - icZ[1], icZ[3] - icZ[2]];

      var isZh = document.body.classList.contains("lang-zh");
      var tbody = document.getElementById("qp-tbody");
      var bars = document.getElementById("qp-bars");
      var warn = document.getElementById("qp-warn");
      var mdOut = document.getElementById("qp-md-out");
      var hasNeg = false;

      var rowsHtml = "";
      var barsHtml = "";
      var mdLines = [
        "| Ring | Cumulative Cancer (`#cc_z`) | Cumulative Immune (`#ic_z`) | Pure Ring Cancer (`#cc_r`) | Pure Ring Immune (`#ic_r`) | Cancer Ratio (`ratio_cc`) | Immune Ratio (`ratio_ic`) |",
        "| :--- | ---: | ---: | ---: | ---: | ---: | ---: |"
      ];

      var zoneNamesZh = ["Ring 0（腫瘤核心）", "Ring 1（內環邊界）", "Ring 2（外環邊界）", "Ring 3（最外周圍）"];
      var zoneNamesEn = ["Ring 0 (Core)", "Ring 1 (Inner)", "Ring 2 (Border)", "Ring 3 (Outer)"];

      for (var i = 0; i < 4; i++) {
        if (ccR[i] < 0 || icR[i] < 0) hasNeg = true;
        var cPure = Math.max(0, ccR[i]);
        var iPure = Math.max(0, icR[i]);
        var tot = cPure + iPure;
        var pCC = tot > 0 ? (cPure / tot) * 100 : 0;
        var pIC = tot > 0 ? (iPure / tot) * 100 : 0;

        rowsHtml +=
          "<tr>" +
          "<td><strong>" + (isZh ? zoneNamesZh[i] : zoneNamesEn[i]) + "</strong></td>" +
          "<td class='mono'>" + ccR[i].toLocaleString() + "</td>" +
          "<td class='mono'>" + icR[i].toLocaleString() + "</td>" +
          "<td class='mono' style='color:#a32c2c;font-weight:700'>" + (tot ? pCC.toFixed(2) + "%" : "N/A") + "</td>" +
          "<td class='mono' style='color:#1b6b46;font-weight:700'>" + (tot ? pIC.toFixed(2) + "%" : "N/A") + "</td>" +
          "</tr>";

        barsHtml +=
          "<div class='ring-bar-row'>" +
          "<strong>Ring " + i + "</strong>" +
          "<div class='dual-bar'>" +
            "<div class='seg-cc' style='width:" + pCC.toFixed(1) + "%'>" + (pCC >= 11 ? pCC.toFixed(1) + "%" : "") + "</div>" +
            "<div class='seg-ic' style='width:" + pIC.toFixed(1) + "%'>" + (pIC >= 11 ? pIC.toFixed(1) + "%" : "") + "</div>" +
          "</div>" +
          "<span class='meta'>" +
            (isZh ? "癌 " : "Ca ") + pCC.toFixed(1) + "% / " + (isZh ? "免 " : "Im ") + pIC.toFixed(1) + "%" +
          "</span>" +
          "</div>";

        mdLines.push(
          "| Ring " + i + " | " + ccZ[i] + " | " + icZ[i] + " | " + ccR[i] + " | " + icR[i] + " | " +
          (tot ? pCC.toFixed(2) + "%" : "N/A") + " | " + (tot ? pIC.toFixed(2) + "%" : "N/A") + " |"
        );
      }

      tbody.innerHTML = rowsHtml;
      bars.innerHTML = barsHtml;
      mdOut.textContent = mdLines.join("\n");

      if (hasNeg) {
        warn.style.display = "block";
        warn.textContent = isZh
          ? "⚠️ 偵測到負數純環計數！代表外圈累積數小於內圈（請確認 Ring 0 ⊂ Ring 1 ⊂ Ring 2 ⊂ Ring 3 且輸入的是 QuPath 每個環的總數）。"
          : "⚠️ Negative pure-ring count detected! Outer zone count must be ≥ inner zone count (ensure Ring 0 ⊂ Ring 1 ⊂ Ring 2 ⊂ Ring 3).";
      } else {
        warn.style.display = "none";
      }

      var r1Tot = Math.max(1, Math.max(0, ccR[1]) + Math.max(0, icR[1]));
      var r2Tot = Math.max(1, Math.max(0, ccR[2]) + Math.max(0, icR[2]));
      var r3Tot = Math.max(1, Math.max(0, ccR[3]) + Math.max(0, icR[3]));
      var icR1 = (Math.max(0, icR[1]) / r1Tot) * 100;
      var icR2 = (Math.max(0, icR[2]) / r2Tot) * 100;
      var ccR3 = (Math.max(0, ccR[3]) / r3Tot) * 100;

      var interp = document.getElementById("qp-interp");
      if (isZh) {
        interp.textContent =
          "自動臨床解讀：內環（Ring 1）免疫細胞佔比 " + icR1.toFixed(1) + "%（反映免疫細胞向腫瘤核心滲透的程度）；" +
          "邊界環（Ring 2）免疫細胞佔比 " + icR2.toFixed(1) + "%" +
          (icR2 >= 50 ? "，免疫細胞佔優勢、有效包圍腫瘤邊界；" : "，癌細胞佔優勢、顯示腫瘤正在突破邊界；") +
          "最外環（Ring 3）癌細胞佔比 " + ccR3.toFixed(1) + "%" +
          (ccR3 < 15 ? "，向外擴散比例偏低，轉移風險相對受控。" : "，外圍出現顯著比例癌細胞，需警惕向外侵襲與轉移風險。");
      } else {
        interp.textContent =
          "Auto clinical reading: Inner ring (Ring 1) has " + icR1.toFixed(1) + "% immune cells (inward immune infiltration); " +
          "Border ring (Ring 2) has " + icR2.toFixed(1) + "% immune cells (" +
          (icR2 >= 50 ? "immune cells dominate and hold the boundary" : "cancer cells outnumber immune cells at the border") +
          "); Outer ring (Ring 3) has " + ccR3.toFixed(1) + "% cancer cells (" +
          (ccR3 < 15 ? "low outward escape, relatively contained." : "notable outward tumour spread, suggesting elevated metastasis risk.") + ")";
      }
    };

    qpBox.querySelectorAll("input").forEach(function (inp) {
      inp.addEventListener("input", window.recalcQuPath);
    });
    qpBox.querySelectorAll("[data-qp-preset]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var key = btn.getAttribute("data-qp-preset");
        var p = PRESETS[key];
        if (!p) return;
        for (var i = 0; i < 4; i++) {
          document.getElementById("qp-cc-" + i).value = p.cc[i];
          document.getElementById("qp-ic-" + i).value = p.ic[i];
        }
        qpBox.querySelectorAll("[data-qp-preset]").forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        window.recalcQuPath();
      });
    });
    window.recalcQuPath();
  }

  /* 9. Script Page Search + Part Filter + Topic Chips */
  var scriptSearch = document.getElementById("script-search");
  if (scriptSearch) {
    var activePart = "all";
    var statusEl = document.getElementById("script-status");

    function filterScript() {
      var q = scriptSearch.value.trim().toLowerCase();
      var shown = 0;
      var total = 0;

      document.querySelectorAll(".part-block").forEach(function (block) {
        var pid = block.getAttribute("data-part");
        var partMatch = (activePart === "all" || activePart === pid);
        var blockHasVisible = false;

        block.querySelectorAll(".utter").forEach(function (row) {
          total++;
          var match = partMatch && (q.length === 0 || row.textContent.toLowerCase().indexOf(q) !== -1);
          row.classList.toggle("hidden", !match);
          if (match) {
            shown++;
            blockHasVisible = true;
          }
        });
        block.classList.toggle("hidden", !blockHasVisible);
      });

      if (statusEl) {
        var isZh = document.body.classList.contains("lang-zh");
        statusEl.textContent = isZh
          ? "顯示 " + shown + " / " + total + " 段旁白"
          : "Showing " + shown + " / " + total + " segments";
      }
    }

    scriptSearch.addEventListener("input", filterScript);

    document.querySelectorAll("[data-part-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        activePart = btn.getAttribute("data-part-filter");
        document.querySelectorAll("[data-part-filter]").forEach(function (b) {
          b.classList.toggle("active", b === btn);
        });
        filterScript();
      });
    });

    document.querySelectorAll("[data-quick-term]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        scriptSearch.value = btn.getAttribute("data-quick-term");
        filterScript();
      });
    });

    filterScript();
  }
})();
