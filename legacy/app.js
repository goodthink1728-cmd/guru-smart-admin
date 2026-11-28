(function () {
  const STORAGE_KEY = "arabic_plus_rdm_state_v3";

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function ensureColumnShorts(parsed) {
    const defCols = window.ARABIC_PLUS_DATA.defaultColumns;
    ["ganjil", "genap"].forEach((sem) => {
      if (!parsed.columnHeaders) parsed.columnHeaders = deepClone(defCols);
      if (!parsed.columnHeaders[sem]) parsed.columnHeaders[sem] = deepClone(defCols[sem]);
      if (!parsed.columnHeaders[sem].pShort) parsed.columnHeaders[sem].pShort = deepClone(defCols[sem].pShort);
      if (!parsed.columnHeaders[sem].kShort) parsed.columnHeaders[sem].kShort = deepClone(defCols[sem].kShort);
    });
    return parsed;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.settings && parsed.classes && parsed.curriculum) {
          return ensureColumnShorts(parsed);
        }
      }
    } catch (e) {
      console.warn("Gagal membaca localStorage:", e);
    }
    return {
      settings: deepClone(window.ARABIC_PLUS_DATA.defaultSettings),
      curriculum: deepClone(window.ARABIC_PLUS_DATA.defaultCurriculum),
      columnHeaders: deepClone(window.ARABIC_PLUS_DATA.defaultColumns),
      classes: deepClone(window.ARABIC_PLUS_DATA.classes)
    };
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn("Gagal menyimpan localStorage:", e);
    }
  }

  function showToast(msg) {
    const box = document.getElementById("toastBox");
    box.textContent = msg;
    box.classList.add("show");
    clearTimeout(box._timer);
    box._timer = setTimeout(() => box.classList.remove("show"), 2600);
  }

  function getActiveClass() {
    const cls = state.classes[state.settings.activeClassId];
    if (cls) return cls;
    const firstKey = Object.keys(state.classes)[0];
    state.settings.activeClassId = firstKey;
    return state.classes[firstKey];
  }

  function parseNum(val) {
    if (val === null || val === undefined || val === "") return null;
    const n = Number(val);
    return Number.isFinite(n) ? n : null;
  }

  function avgArray(arr, treatZeroAsEmpty) {
    const nums = arr
      .map(parseNum)
      .filter((v) => v !== null && (!treatZeroAsEmpty || v > 0));
    if (!nums.length) return null;
    return nums.reduce((a, b) => a + b, 0) / nums.length;
  }

  function computeRawScore(student, semester, settings) {
    const data = student[semester];
    const avgP = avgArray(data.p, settings.treatZeroAsEmpty);
    const avgK = avgArray(data.k, settings.treatZeroAsEmpty);
    const pts = parseNum(data.pts);
    // Untuk semester ganjil jika PAS kosong, gunakan kolom ASAS (indeks 7 pada P) bila ada
    const pasRaw = parseNum(data.pas);
    const asasCol = semester === "ganjil" ? parseNum(data.p[7]) : null;
    const uas = pasRaw !== null ? pasRaw : asasCol;

    let harian = null;
    if (avgP !== null && avgK !== null) harian = (avgP + avgK) / 2;
    else if (avgP !== null) harian = avgP;
    else if (avgK !== null) harian = avgK;

    let raw = null;
    if (settings.formulaMode === "harian_asas") {
      let sumW = 0;
      let sumV = 0;
      if (harian !== null && settings.weightHarian > 0) {
        sumV += harian * settings.weightHarian;
        sumW += settings.weightHarian;
      }
      if (uas !== null && settings.weightAsas > 0) {
        sumV += uas * settings.weightAsas;
        sumW += settings.weightAsas;
      }
      raw = sumW > 0 ? sumV / sumW : harian;
    } else if (settings.formulaMode === "max_pk") {
      const pkMax =
        avgP !== null && avgK !== null
          ? Math.max(avgP, avgK)
          : avgP !== null
          ? avgP
          : avgK;
      if (pkMax !== null && uas !== null && settings.weightPAS > 0) {
        const wMain = Math.max(1, settings.weightP + settings.weightK);
        raw = (pkMax * wMain + uas * settings.weightPAS) / (wMain + settings.weightPAS);
      } else {
        raw = pkMax;
      }
    } else {
      // weighted
      const parts = [
        { val: avgP, w: Number(settings.weightP) || 0 },
        { val: avgK, w: Number(settings.weightK) || 0 },
        { val: pts, w: Number(settings.weightPTS) || 0 },
        { val: pasRaw, w: Number(settings.weightPAS) || 0 }
      ];
      let sumW = 0;
      let sumV = 0;
      parts.forEach((item) => {
        if (item.val !== null && item.w > 0) {
          sumV += item.val * item.w;
          sumW += item.w;
        }
      });
      raw = sumW > 0 ? sumV / sumW : harian;
    }

    return { avgP, avgK, harian, pts, uas: pasRaw !== null ? pasRaw : asasCol, raw };
  }

  function computeAllStudents(cls, semester, settings) {
    const baseList = cls.students.map((st) => ({
      student: st,
      ...computeRawScore(st, semester, settings)
    }));

    const validRaws = baseList.map((x) => x.raw).filter((v) => v !== null);
    const minRaw = validRaws.length ? Math.min(...validRaws) : 0;
    const maxRaw = validRaws.length ? Math.max(...validRaws) : 100;
    const kMin = Number(settings.katrolMin) || 75;
    const kMax = Number(settings.katrolMax) || 98;

    return baseList.map((item) => {
      let autoFinal = item.raw;
      if (autoFinal !== null && settings.useKatrol) {
        if (maxRaw === minRaw) {
          autoFinal = Math.max(kMin, Math.min(kMax, autoFinal));
        } else {
          autoFinal = kMin + ((autoFinal - minRaw) * (kMax - kMin)) / (maxRaw - minRaw);
        }
      }
      const autoRounded = autoFinal !== null ? Math.round(autoFinal) : null;
      const manual = parseNum(item.student[semester].manualRdm);
      const rdmFinal = manual !== null ? Math.round(manual) : autoRounded;
      return {
        ...item,
        autoRounded,
        manual,
        rdmFinal
      };
    });
  }

  function getPredicate(score, kktp) {
    if (score === null) return { grade: "-", label: "Belum Dinilai", cls: "badge-warn" };
    if (score >= 90) return { grade: "A", label: "Sangat Baik (Tuntas)", cls: "badge-pass" };
    if (score >= 82) return { grade: "B", label: "Baik (Tuntas)", cls: "badge-pass" };
    if (score >= kktp) return { grade: "C", label: "Cukup (Tuntas)", cls: "badge-pass" };
    return { grade: "D", label: "Perlu Bimbingan", cls: "badge-fail" };
  }

  function getActiveMateriList() {
    const t = state.settings.tingkat;
    const s = state.settings.semester;
    return (state.curriculum[t] && state.curriculum[t][s]) || [];
  }

  function getMateriSummaryString() {
    return getActiveMateriList()
      .map((m) => m.arab || m.indo)
      .filter(Boolean)
      .join(" ، ");
  }

  function buildCompetencyDescription(score, nama) {
    const materi = getActiveMateriList();
    const topikIndo = materi.map((m) => `${m.bab} (${m.indo})`).join(", ");
    if (score === null) return "Nilai belum diinput.";
    const kktp = Number(state.settings.kktp) || 75;
    if (score >= 90) {
      return `Menunjukkan penguasaan sangat baik pada materi ${topikIndo}.`;
    }
    if (score >= 82) {
      return `Menunjukkan penguasaan baik dalam memahami dan menerapkan materi ${topikIndo}.`;
    }
    if (score >= kktp) {
      return `Cukup mampu menguasai materi ${topikIndo}, perlu penguatan kosakata dan tarkib.`;
    }
    return `Memerlukan bimbingan lanjutan pada materi ${topikIndo} agar mencapai KKTP (${kktp}).`;
  }

  // ================= RENDER HEADER & CONTEXT =================
  function renderHeader() {
    const s = state.settings;
    document.getElementById("headerAppTitle").textContent = s.appTitle;
    document.getElementById("headerMadrasahInfo").textContent =
      `${s.madrasahName} • TP ${s.tahunPelajaran} • Mapel: ${s.bidangStudi}`;

    document.getElementById("ctxTingkat").value = s.tingkat;
    document.getElementById("ctxSemester").value = s.semester;

    const clsSelect = document.getElementById("ctxClass");
    const matchingClasses = Object.values(state.classes).filter((c) => c.tingkat === s.tingkat);
    const listToShow = matchingClasses.length ? matchingClasses : Object.values(state.classes);

    clsSelect.innerHTML = "";
    listToShow.forEach((c) => {
      const opt = document.createElement("option");
      opt.value = c.id;
      opt.textContent = `${c.name} (${c.students.length} siswa)`;
      clsSelect.appendChild(opt);
    });
    if (!listToShow.some((c) => c.id === s.activeClassId)) {
      s.activeClassId = listToShow[0].id;
    }
    clsSelect.value = s.activeClassId;
  }

  function renderKpiStats() {
    const cls = getActiveClass();
    const sem = state.settings.semester;
    const kktp = Number(state.settings.kktp) || 75;
    const rows = computeAllStudents(cls, sem, state.settings);
    const valid = rows.map((r) => r.rdmFinal).filter((v) => v !== null);
    const avg = valid.length ? (valid.reduce((a, b) => a + b, 0) / valid.length).toFixed(1) : "-";
    const maxV = valid.length ? Math.max(...valid) : "-";
    const minV = valid.length ? Math.min(...valid) : "-";
    const tuntas = valid.filter((v) => v >= kktp).length;

    document.getElementById("kpiStats").innerHTML = `
      <div class="stat-card">
        <div class="stat-label">Kelas &amp; Semester Aktif</div>
        <div class="stat-value">${cls.name} • ${sem === "ganjil" ? "Ganjil" : "Genap"}</div>
        <div class="stat-sub">Tingkat Kelas ${state.settings.tingkat} MTs • ${cls.students.length} Siswa</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Rata-Rata Nilai RDM</div>
        <div class="stat-value">${avg}</div>
        <div class="stat-sub">Min: ${minV} | Max: ${maxV}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Ketuntasan (KKTP ≥ ${kktp})</div>
        <div class="stat-value">${tuntas} / ${cls.students.length}</div>
        <div class="stat-sub">${valid.length ? Math.round((tuntas / cls.students.length) * 100) : 0}% siswa tuntas</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Materi Bab Aktif</div>
        <div class="stat-value" style="font-size:1.15rem;">${sem === "ganjil" ? "Bab 1 s.d. Bab 3" : "Bab 4 s.d. Bab 6"}</div>
        <div class="stat-sub arabic-text" style="font-size:0.95rem; text-align:left;">${getMateriSummaryString()}</div>
      </div>
    `;
  }

  // ================= TAB 1: GRADES TABLE =================
  function renderGradesTable() {
    const cls = getActiveClass();
    const sem = state.settings.semester;
    const s = state.settings;
    const pShort = state.columnHeaders[sem].pShort || window.ARABIC_PLUS_DATA.defaultColumns[sem].pShort;
    const pHeaders = state.columnHeaders[sem].pHeaders;
    const kShort = state.columnHeaders[sem].kShort || window.ARABIC_PLUS_DATA.defaultColumns[sem].kShort;
    const kHeaders = state.columnHeaders[sem].kHeaders;
    const pCount = pHeaders.length;
    const kCount = sem === "ganjil" ? 10 : 8;

    document.getElementById("nilaiSectionTitle").textContent =
      `DAFTAR NILAI ${s.bidangStudi.toUpperCase()} — KELAS ${cls.name} (${sem === "ganjil" ? "Ganjil" : "Genap"} TP ${s.tahunPelajaran})`;

    const modeDesc =
      s.formulaMode === "weighted"
        ? `Terbobot (P ${s.weightP}% + K ${s.weightK}% + UTS ${s.weightPTS}% + UAS ${s.weightPAS}%)`
        : s.formulaMode === "harian_asas"
        ? `Harian ${s.weightHarian}% + ASAS/UAS ${s.weightAsas}%`
        : `Nilai Tertinggi P/K (+ UAS)`;

    document.getElementById("formulaBanner").innerHTML = `
      <strong>Rumus Aktif:</strong> ${modeDesc}
      ${s.useKatrol ? ` • <strong>Katrol Aktif:</strong> Rentang ${s.katrolMin}–${s.katrolMax}` : ""}
      • Sesuai template <code>DAFTAR NILAI</code>: kolom 1–${pCount} (P), 1–${kCount} (K), PTS, ${sem === "ganjil" ? "PAS" : "PAT"}, Rapot (P/K), dan <strong>1 Nilai RDM Final</strong>.
      <button class="btn btn-outline btn-sm" id="btnClearManualOverrides" style="margin-left:10px;">
        🔄 Hitung Ulang Semua dari Rumus (Hapus Manual Override)
      </button>
    `;
    document.getElementById("btnClearManualOverrides").onclick = () => {
      if (!confirm("Hapus penyesuaian manual pada kolom Nilai RDM Final dan hitung semua otomatis dari rumus?")) return;
      cls.students.forEach((st) => {
        st[sem].manualRdm = null;
      });
      saveState();
      renderAll();
      showToast("Semua nilai RDM dihitung otomatis dari rumus.");
    };

    const thead = document.getElementById("gradesTableHead");
    thead.innerHTML = `
      <tr>
        <th rowspan="2" class="sticky-no">No</th>
        <th rowspan="2" class="sticky-name">Nama Siswa</th>
        <th rowspan="2">L/P</th>
        <th colspan="${pCount}">Penilaian Pengetahuan (P)</th>
        <th rowspan="2">Rata</th>
        <th colspan="${kCount}" class="col-k">Penilaian Keterampilan (K)</th>
        <th rowspan="2" class="col-k">Rata</th>
        <th rowspan="2" class="col-exam">PTS</th>
        <th rowspan="2" class="col-exam">${sem === "ganjil" ? "PAS" : "PAT"}</th>
        <th colspan="2" class="col-rdm">Rapot</th>
        <th rowspan="2" class="col-rdm">Hasil Rumus</th>
        <th rowspan="2" class="col-rdm">Nilai RDM<br/><small style="font-weight:400;">(1 Nilai)</small></th>
        <th rowspan="2" class="no-print">Aksi</th>
      </tr>
      <tr class="sub-header">
        ${pShort
          .slice(0, pCount)
          .map((lbl, idx) => {
            const desc = pHeaders[idx] || `Pengetahuan ${lbl}`;
            return `<th title="${escapeHtml(desc)}">${escapeHtml(lbl)}</th>`;
          })
          .join("")}
        ${kShort
          .slice(0, kCount)
          .map((lbl, idx) => {
            const desc = kHeaders[idx] || `Keterampilan ${lbl}`;
            return `<th class="col-k" title="${escapeHtml(desc)}">${escapeHtml(lbl)}</th>`;
          })
          .join("")}
        <th class="col-rdm">P</th>
        <th class="col-rdm">K</th>
      </tr>
    `;

    const computed = computeAllStudents(cls, sem, s);
    const tbody = document.getElementById("gradesTableBody");
    const kktp = Number(s.kktp) || 75;

    tbody.innerHTML = computed
      .map((row, rIdx) => {
        const st = row.student;
        const d = st[sem];
        const pCells = Array.from({ length: pCount }, (_, cIdx) => {
          const val = d.p[cIdx] ?? "";
          const lowCls = val !== "" && Number(val) < kktp ? "low-score" : "";
          const desc = pHeaders[cIdx] || `P${cIdx + 1}`;
          return `<td style="text-align:center;"><input type="number" min="0" max="100" class="score-input ${lowCls}" data-row="${rIdx}" data-group="p" data-col="${cIdx}" value="${val}" title="${escapeHtml(desc)}"/></td>`;
        }).join("");

        const kCells = Array.from({ length: kCount }, (_, cIdx) => {
          const val = d.k[cIdx] ?? "";
          const lowCls = val !== "" && Number(val) < kktp ? "low-score" : "";
          const desc = kHeaders[cIdx] || `K${cIdx + 1}`;
          return `<td style="text-align:center;"><input type="number" min="0" max="100" class="score-input ${lowCls}" data-row="${rIdx}" data-group="k" data-col="${cIdx}" value="${val}" title="${escapeHtml(desc)}"/></td>`;
        }).join("");

        const ptsVal = d.pts ?? "";
        const pasVal = d.pas ?? "";
        const manVal = d.manualRdm ?? "";
        const isManual = manVal !== "";
        const rapotP = row.avgP !== null ? Math.round(row.avgP) : "-";
        const rapotK = row.avgK !== null ? Math.round(row.avgK) : "-";

        return `
          <tr>
            <td class="sticky-no">${rIdx + 1}</td>
            <td class="sticky-name" title="${escapeHtml(st.nama)}">${escapeHtml(st.nama)}</td>
            <td style="text-align:center;">${escapeHtml(st.lp || "-")}</td>
            ${pCells}
            <td class="calc-cell">${row.avgP !== null ? row.avgP.toFixed(1) : "-"}</td>
            ${kCells}
            <td class="calc-cell">${row.avgK !== null ? row.avgK.toFixed(1) : "-"}</td>
            <td style="text-align:center;"><input type="number" min="0" max="100" class="score-input" data-row="${rIdx}" data-group="pts" data-col="0" value="${ptsVal}"/></td>
            <td style="text-align:center;"><input type="number" min="0" max="100" class="score-input" data-row="${rIdx}" data-group="pas" data-col="0" value="${pasVal}"/></td>
            <td class="calc-cell">${rapotP}</td>
            <td class="calc-cell">${rapotK}</td>
            <td class="calc-cell">${row.autoRounded !== null ? row.autoRounded : "-"}</td>
            <td class="rdm-cell">
              <input type="number" min="0" max="100"
                class="score-input ${isManual ? "manual-override" : ""}"
                placeholder="${row.autoRounded ?? ""}"
                data-row="${rIdx}" data-group="manualRdm" data-col="0"
                value="${manVal}"
                title="${isManual ? "Nilai penyesuaian manual (kosongkan untuk kembali ke otomatis)" : "Otomatis mengikuti Hasil Rumus"}"/>
            </td>
            <td class="no-print" style="text-align:center;">
              <button class="btn btn-danger btn-sm btn-del-student" data-row="${rIdx}" title="Hapus siswa">✕</button>
            </td>
          </tr>
        `;
      })
      .join("");

    renderKeteranganSection(sem, pShort, pHeaders, kShort, kHeaders, kCount);
  }

  function renderKeteranganSection(sem, pShort, pHeaders, kShort, kHeaders, kCount) {
    const box = document.getElementById("keteranganContainer");
    if (!box) return;
    box.innerHTML = `
      <div class="form-grid" style="grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));">
        <div class="bab-card">
          <div class="bab-card-head">
            <span class="bab-pill">NILAI PENGETAHUAN (P)</span>
            <span style="font-size:0.78rem; color:var(--slate-600);">Kolom 1–${pHeaders.length}</span>
          </div>
          ${pHeaders
            .map(
              (h, idx) => `
              <div style="display:flex; align-items:center; gap:8px; margin-bottom:6px;">
                <span style="min-width:44px; font-weight:700; font-size:0.8rem; color:var(--emerald-900);">${escapeHtml(pShort[idx] || String(idx + 1))}</span>
                <input type="text" class="ket-edit-input" data-hdr-type="p" data-hdr-idx="${idx}" value="${escapeHtml(h)}" placeholder="Isi materi/KD pengetahuan..." style="flex:1; padding:5px 8px; border:1px solid var(--border-color); border-radius:6px; font-size:0.82rem;" />
              </div>
            `
            )
            .join("")}
        </div>
        <div class="bab-card genap">
          <div class="bab-card-head">
            <span class="bab-pill">NILAI KETERAMPILAN (K)</span>
            <span style="font-size:0.78rem; color:var(--slate-600);">Kolom 1–${kCount}</span>
          </div>
          ${kHeaders
            .slice(0, kCount)
            .map(
              (h, idx) => `
              <div style="display:flex; align-items:center; gap:8px; margin-bottom:6px;">
                <span style="min-width:44px; font-weight:700; font-size:0.8rem; color:var(--emerald-900);">${escapeHtml(kShort[idx] || String(idx + 1))}</span>
                <input type="text" class="ket-edit-input" data-hdr-type="k" data-hdr-idx="${idx}" value="${escapeHtml(h)}" placeholder="Isi keterangan tadrib/praktik..." style="flex:1; padding:5px 8px; border:1px solid var(--border-color); border-radius:6px; font-size:0.82rem;" />
              </div>
            `
            )
            .join("")}
        </div>
      </div>
    `;
  }

  // ================= TAB 2: MATERI KURIKULUM =================
  function renderMateriTab() {
    const t = state.settings.tingkat;
    document.getElementById("materiTingkatLabel").textContent = `Kelas ${t} MTs`;
    const curr = state.curriculum[t];

    function buildBabCards(list, semKey, isGenap) {
      return list
        .map(
          (item, idx) => `
          <div class="bab-card ${isGenap ? "genap" : ""}">
            <div class="bab-card-head">
              <span class="bab-pill">${escapeHtml(item.bab)}</span>
              <span style="font-size:0.78rem; color:var(--slate-600);">Semester ${semKey === "ganjil" ? "Ganjil" : "Genap"}</span>
            </div>
            <div class="form-group" style="margin-bottom:8px;">
              <label>Judul Materi (Bahasa Arab)</label>
              <input type="text" class="arabic-text" data-mat-sem="${semKey}" data-mat-idx="${idx}" data-mat-field="arab" value="${escapeHtml(item.arab)}"/>
            </div>
            <div class="form-group" style="margin-bottom:8px;">
              <label>Judul Bab (Bahasa Indonesia)</label>
              <input type="text" data-mat-sem="${semKey}" data-mat-idx="${idx}" data-mat-field="indo" value="${escapeHtml(item.indo)}"/>
            </div>
            <div class="form-group" style="margin-bottom:8px;">
              <label>Materi Pokok / Qawaid / Tadrib</label>
              <textarea rows="2" data-mat-sem="${semKey}" data-mat-idx="${idx}" data-mat-field="materiPokok">${escapeHtml(item.materiPokok)}</textarea>
            </div>
            <div class="form-group">
              <label>Tujuan Pembelajaran (CP / TP)</label>
              <textarea rows="2" data-mat-sem="${semKey}" data-mat-idx="${idx}" data-mat-field="tujuanPembelajaran">${escapeHtml(item.tujuanPembelajaran)}</textarea>
            </div>
          </div>
        `
        )
        .join("");
    }

    document.getElementById("materiGanjilGrid").innerHTML = buildBabCards(curr.ganjil, "ganjil", false);
    document.getElementById("materiGenapGrid").innerHTML = buildBabCards(curr.genap, "genap", true);
  }

  // ================= TAB 3: REKAP RAPOR =================
  function renderRaporTab() {
    const cls = getActiveClass();
    const s = state.settings;
    const sem = s.semester;
    const kktp = Number(s.kktp) || 75;
    const rows = computeAllStudents(cls, sem, s);

    document.getElementById("kopMadrasah").textContent = s.madrasahName;
    document.getElementById("kopAlamat").textContent = s.madrasahAddress;
    document.getElementById("kopJudul").textContent =
      `REKAPITULASI NILAI RAPOR ${s.bidangStudi.toUpperCase()} — KELAS ${cls.name}`;
    document.getElementById("kopSub").textContent =
      `Tahun Pelajaran ${s.tahunPelajaran} • Semester ${sem === "ganjil" ? "Ganjil" : "Genap"} • Wali Kelas: ${cls.waliKelas || "-"} • KKTP: ${kktp}`;

    document.getElementById("raporTableBody").innerHTML = rows
      .map((r, idx) => {
        const st = r.student;
        const pred = getPredicate(r.rdmFinal, kktp);
        const nisDisplay = [st.nis, st.nisn].filter(Boolean).join(" / ") || "-";
        return `
          <tr>
            <td style="text-align:center;">${idx + 1}</td>
            <td style="font-size:0.78rem;">${escapeHtml(nisDisplay)}</td>
            <td style="font-weight:600;">${escapeHtml(st.nama)}</td>
            <td style="text-align:center;">${escapeHtml(st.lp || "-")}</td>
            <td style="text-align:center;">${r.avgP !== null ? r.avgP.toFixed(1) : "-"}</td>
            <td style="text-align:center;">${r.avgK !== null ? r.avgK.toFixed(1) : "-"}</td>
            <td style="text-align:center;">${r.pts !== null ? r.pts : "-"}</td>
            <td style="text-align:center;">${r.uas !== null ? r.uas : "-"}</td>
            <td class="rdm-cell">${r.rdmFinal !== null ? r.rdmFinal : "-"}</td>
            <td style="text-align:center; font-weight:700;">${pred.grade}</td>
            <td style="text-align:center;"><span class="badge ${pred.cls}">${pred.label}</span></td>
            <td style="font-size:0.79rem;">${escapeHtml(buildCompetencyDescription(r.rdmFinal, st.nama))}</td>
          </tr>
        `;
      })
      .join("");

    document.getElementById("sigKamadName").textContent = s.namaKamad;
    document.getElementById("sigKamadNip").textContent = s.nipKamad ? `NIP. ${s.nipKamad}` : "";
    document.getElementById("sigTempatTanggal").textContent = s.tempatTanggal;
    document.getElementById("sigMapel").textContent = s.bidangStudi;
    document.getElementById("sigGuruName").textContent = s.namaGuru;
    document.getElementById("sigGuruNip").textContent = s.nipGuru ? `NIP. ${s.nipGuru}` : "";
  }

  // ================= TAB 4: EXPORT RDM =================
  function renderRdmTab() {
    const cls = getActiveClass();
    const s = state.settings;
    const sem = s.semester;
    const rows = computeAllStudents(cls, sem, s);

    document.getElementById("rdmSumatifName").value = cls.sumatifNama || "SUM 1";
    document.getElementById("rdmKelasLabel").value = `${cls.rdmLabel || cls.name}/${s.bidangStudi}`;
    document.getElementById("rdmMateriPreview").value = getMateriSummaryString();

    document.getElementById("rdmTableBody").innerHTML = rows
      .map((r, idx) => {
        const st = r.student;
        const val = r.rdmFinal !== null ? r.rdmFinal : "";
        const harianVal = s.syncSingleRdmValue ? val : (r.harian !== null ? Math.round(r.harian) : val);
        const asasVal = s.syncSingleRdmValue ? val : (r.uas !== null ? Math.round(r.uas) : val);
        return `
          <tr>
            <td style="text-align:center;">${idx + 1}</td>
            <td style="font-family:monospace; font-size:0.74rem; max-width:200px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="${escapeHtml(st.idSiswa || "")}">
              ${escapeHtml(st.idSiswa || "-")}
            </td>
            <td style="text-align:center;">${escapeHtml(st.nis || "-")}</td>
            <td style="text-align:center;">${escapeHtml(st.nisn || "-")}</td>
            <td style="font-weight:600;">${escapeHtml(st.nama)}</td>
            <td class="calc-cell">${harianVal === "" ? "-" : harianVal}</td>
            <td class="calc-cell">${asasVal === "" ? "-" : asasVal}</td>
            <td class="rdm-cell">${val === "" ? "-" : val}</td>
          </tr>
        `;
      })
      .join("");
  }

  // ================= TAB 5: IDENTITAS & RUMUS =================
  function renderIdentitasTab() {
    const s = state.settings;
    const cls = getActiveClass();
    document.getElementById("setAppTitle").value = s.appTitle;
    document.getElementById("setMadrasahName").value = s.madrasahName;
    document.getElementById("setMadrasahAddress").value = s.madrasahAddress;
    document.getElementById("setNsmNpsn").value = s.nsmNpsn;
    document.getElementById("setTahunPelajaran").value = s.tahunPelajaran;
    document.getElementById("setBidangStudi").value = s.bidangStudi;
    document.getElementById("setKktp").value = s.kktp;
    document.getElementById("setNamaGuru").value = s.namaGuru;
    document.getElementById("setNipGuru").value = s.nipGuru;
    document.getElementById("setWaliKelas").value = cls.waliKelas || "";
    document.getElementById("setNamaKamad").value = s.namaKamad;
    document.getElementById("setNipKamad").value = s.nipKamad;
    document.getElementById("setTempatTanggal").value = s.tempatTanggal;

    document.getElementById("setFormulaMode").value = s.formulaMode;
    document.getElementById("setWeightP").value = s.weightP;
    document.getElementById("setWeightK").value = s.weightK;
    document.getElementById("setWeightPTS").value = s.weightPTS;
    document.getElementById("setWeightPAS").value = s.weightPAS;
    document.getElementById("setWeightHarian").value = s.weightHarian;
    document.getElementById("setWeightAsas").value = s.weightAsas;
    document.getElementById("setTreatZeroAsEmpty").checked = !!s.treatZeroAsEmpty;
    document.getElementById("setUseKatrol").checked = !!s.useKatrol;
    document.getElementById("setSyncSingleRdmValue").checked = !!s.syncSingleRdmValue;
    document.getElementById("setKatrolMin").value = s.katrolMin;
    document.getElementById("setKatrolMax").value = s.katrolMax;
  }

  function renderAll() {
    renderHeader();
    renderKpiStats();
    renderGradesTable();
    renderMateriTab();
    renderRaporTab();
    renderRdmTab();
    renderIdentitasTab();
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ================= EVENT HANDLERS =================
  // Tabs
  document.querySelectorAll(".nav-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".nav-tab").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(btn.dataset.tab).classList.add("active");
    });
  });

  // Context switchers
  document.getElementById("ctxTingkat").addEventListener("change", (e) => {
    state.settings.tingkat = e.target.value;
    const matching = Object.values(state.classes).filter((c) => c.tingkat === e.target.value);
    if (matching.length) {
      state.settings.activeClassId = matching[0].id;
    }
    saveState();
    renderAll();
    showToast(`Beralih ke Tingkat Kelas ${e.target.value} MTs.`);
  });

  document.getElementById("ctxClass").addEventListener("change", (e) => {
    state.settings.activeClassId = e.target.value;
    const cls = getActiveClass();
    state.settings.tingkat = cls.tingkat;
    saveState();
    renderAll();
  });

  document.getElementById("ctxSemester").addEventListener("change", (e) => {
    state.settings.semester = e.target.value;
    saveState();
    renderAll();
    showToast(`Beralih ke Semester ${e.target.value === "ganjil" ? "Ganjil (Bab 1–3)" : "Genap (Bab 4–6)"}.`);
  });

  // Score editing & header editing
  const gradesTable = document.getElementById("gradesTable");
  gradesTable.addEventListener("change", (e) => {
    const el = e.target;
    if (el.matches(".header-edit-input")) {
      const sem = state.settings.semester;
      const type = el.dataset.hdrType;
      const idx = Number(el.dataset.hdrIdx);
      if (type === "p") state.columnHeaders[sem].pHeaders[idx] = el.value;
      else state.columnHeaders[sem].kHeaders[idx] = el.value;
      saveState();
      return;
    }

    if (el.matches(".score-input")) {
      const cls = getActiveClass();
      const sem = state.settings.semester;
      const rIdx = Number(el.dataset.row);
      const group = el.dataset.group;
      const cIdx = Number(el.dataset.col);
      const val = el.value === "" ? null : Math.max(0, Math.min(100, Number(el.value)));
      const st = cls.students[rIdx];
      if (!st) return;

      if (group === "p" || group === "k") st[sem][group][cIdx] = val;
      else if (group === "pts") st[sem].pts = val;
      else if (group === "pas") st[sem].pas = val;
      else if (group === "manualRdm") st[sem].manualRdm = val;

      saveState();
      renderKpiStats();
      renderGradesTable();
      renderRaporTab();
      renderRdmTab();
    }
  });

  // Keterangan materi input editing
  const ketBox = document.getElementById("keteranganContainer");
  if (ketBox) {
    ketBox.addEventListener("change", (e) => {
      const el = e.target;
      if (!el.matches(".ket-edit-input")) return;
      const sem = state.settings.semester;
      const type = el.dataset.hdrType;
      const idx = Number(el.dataset.hdrIdx);
      if (type === "p") state.columnHeaders[sem].pHeaders[idx] = el.value;
      else state.columnHeaders[sem].kHeaders[idx] = el.value;
      saveState();
      renderGradesTable();
      showToast("Keterangan materi kolom diperbarui.");
    });
  }

  // Delete student
  gradesTable.addEventListener("click", (e) => {
    if (e.target.matches(".btn-del-student")) {
      const cls = getActiveClass();
      const rIdx = Number(e.target.dataset.row);
      const st = cls.students[rIdx];
      if (!st) return;
      if (confirm(`Hapus siswa "${st.nama}" dari kelas ${cls.name}?`)) {
        cls.students.splice(rIdx, 1);
        saveState();
        renderAll();
      }
    }
  });

  // Excel Paste (Ctrl+V) inside score inputs
  gradesTable.addEventListener("paste", (e) => {
    const el = e.target;
    if (!el.matches(".score-input")) return;
    const text = (e.clipboardData || window.clipboardData).getData("text");
    if (!text || (!text.includes("\t") && !text.includes("\n"))) return;

    e.preventDefault();
    const cls = getActiveClass();
    const sem = state.settings.semester;
    const startRow = Number(el.dataset.row);
    const group = el.dataset.group;
    const startCol = Number(el.dataset.col);
    const rows = text.replace(/\r/g, "").split("\n").filter((r) => r.length > 0);

    rows.forEach((line, rOff) => {
      const targetRow = startRow + rOff;
      if (targetRow >= cls.students.length) return;
      const cols = line.split("\t");
      cols.forEach((cellStr, cOff) => {
        const cleaned = cellStr.trim().replace(",", ".");
        const val = cleaned === "" ? null : Number(cleaned);
        if (val !== null && !Number.isFinite(val)) return;
        const st = cls.students[targetRow];
        if (group === "p" || group === "k") {
          const targetCol = startCol + cOff;
          if (targetCol < st[sem][group].length) {
            st[sem][group][targetCol] = val;
          }
        } else if (cOff === 0) {
          st[sem][group] = val;
        }
      });
    });

    saveState();
    renderAll();
    showToast("Data dari Excel berhasil ditempel (paste)!");
  });

  // Add student
  document.getElementById("btnAddStudent").addEventListener("click", () => {
    const nama = prompt("Masukkan Nama Lengkap Siswa:");
    if (!nama || !nama.trim()) return;
    const lp = (prompt("Jenis Kelamin (L / P):", "L") || "L").trim().toUpperCase().startsWith("P") ? "P" : "L";
    const cls = getActiveClass();
    cls.students.push({
      no: cls.students.length + 1,
      idSiswa: "",
      nis: "",
      nisn: "",
      nama: nama.trim(),
      lp,
      ganjil: { p: Array(8).fill(null), k: Array(10).fill(null), pts: null, pas: null, manualRdm: null },
      genap: { p: Array(8).fill(null), k: Array(8).fill(null), pts: null, pas: null, manualRdm: null }
    });
    saveState();
    renderAll();
    showToast(`Siswa "${nama.trim()}" ditambahkan.`);
  });

  // Apply formula (convert current auto values or re-apply katrol)
  document.getElementById("btnApplyKatrolNow").addEventListener("click", () => {
    const cls = getActiveClass();
    const sem = state.settings.semester;
    const computed = computeAllStudents(cls, sem, state.settings);
    computed.forEach((row) => {
      row.student[sem].manualRdm = row.rdmFinal;
    });
    saveState();
    renderAll();
    showToast("Nilai RDM saat ini dikunci sebagai Nilai Final RDM.");
  });

  // Materi editing
  document.getElementById("tab-materi").addEventListener("input", (e) => {
    const el = e.target;
    if (!el.dataset.matSem) return;
    const t = state.settings.tingkat;
    const sem = el.dataset.matSem;
    const idx = Number(el.dataset.matIdx);
    const field = el.dataset.matField;
    state.curriculum[t][sem][idx][field] = el.value;
    saveState();
    renderKpiStats();
    renderRaporTab();
    renderRdmTab();
  });

  document.getElementById("btnResetMateri").addEventListener("click", () => {
    const t = state.settings.tingkat;
    if (!confirm(`Kembalikan daftar materi Kelas ${t} ke kurikulum standar MTs?`)) return;
    state.curriculum[t] = deepClone(window.ARABIC_PLUS_DATA.defaultCurriculum[t]);
    saveState();
    renderAll();
    showToast(`Materi Kelas ${t} dikembalikan ke standar kurikulum.`);
  });

  // RDM metadata inputs
  document.getElementById("rdmSumatifName").addEventListener("input", (e) => {
    getActiveClass().sumatifNama = e.target.value;
    saveState();
  });
  document.getElementById("rdmKelasLabel").addEventListener("input", (e) => {
    const v = e.target.value;
    getActiveClass().rdmLabel = v.split("/")[0] || v;
    saveState();
  });

  // Settings / Identitas binding
  const settingsBinding = [
    ["setAppTitle", "appTitle", "text"],
    ["setMadrasahName", "madrasahName", "text"],
    ["setMadrasahAddress", "madrasahAddress", "text"],
    ["setNsmNpsn", "nsmNpsn", "text"],
    ["setTahunPelajaran", "tahunPelajaran", "text"],
    ["setBidangStudi", "bidangStudi", "text"],
    ["setKktp", "kktp", "number"],
    ["setNamaGuru", "namaGuru", "text"],
    ["setNipGuru", "nipGuru", "text"],
    ["setNamaKamad", "namaKamad", "text"],
    ["setNipKamad", "nipKamad", "text"],
    ["setTempatTanggal", "tempatTanggal", "text"],
    ["setFormulaMode", "formulaMode", "text"],
    ["setWeightP", "weightP", "number"],
    ["setWeightK", "weightK", "number"],
    ["setWeightPTS", "weightPTS", "number"],
    ["setWeightPAS", "weightPAS", "number"],
    ["setWeightHarian", "weightHarian", "number"],
    ["setWeightAsas", "weightAsas", "number"],
    ["setKatrolMin", "katrolMin", "number"],
    ["setKatrolMax", "katrolMax", "number"],
    ["setTreatZeroAsEmpty", "treatZeroAsEmpty", "checkbox"],
    ["setUseKatrol", "useKatrol", "checkbox"],
    ["setSyncSingleRdmValue", "syncSingleRdmValue", "checkbox"]
  ];

  settingsBinding.forEach(([elId, key, kind]) => {
    const el = document.getElementById(elId);
    const evt = kind === "checkbox" || el.tagName === "SELECT" ? "change" : "input";
    el.addEventListener(evt, () => {
      if (kind === "checkbox") state.settings[key] = el.checked;
      else if (kind === "number") state.settings[key] = Number(el.value) || 0;
      else state.settings[key] = el.value;
      saveState();
      renderHeader();
      renderKpiStats();
      renderGradesTable();
      renderRaporTab();
      renderRdmTab();
    });
  });

  document.getElementById("setWaliKelas").addEventListener("input", (e) => {
    getActiveClass().waliKelas = e.target.value;
    saveState();
    renderRaporTab();
  });

  // Modals open/close
  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById(btn.dataset.closeModal).classList.remove("open");
    });
  });

  document.getElementById("btnAddClassModal").addEventListener("click", () => {
    document.getElementById("newClassTingkat").value = state.settings.tingkat;
    document.getElementById("modalAddClass").classList.add("open");
  });

  document.getElementById("btnSaveNewClass").addEventListener("click", () => {
    const tingkat = document.getElementById("newClassTingkat").value;
    const name = document.getElementById("newClassName").value.trim();
    if (!name) return alert("Nama kelas wajib diisi (misal: 8B).");
    const rdmLabel = document.getElementById("newClassRdmLabel").value.trim() || name;
    const waliKelas = document.getElementById("newClassWali").value.trim();
    const pasted = document.getElementById("newClassStudentsPaste").value
      .replace(/\r/g, "")
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    const students = pasted.map((line, i) => {
      const parts = line.split("\t");
      const nama = parts.length > 1 ? parts[1].trim() || parts[0].trim() : parts[0];
      return {
        no: i + 1,
        idSiswa: "",
        nis: "",
        nisn: "",
        nama,
        lp: "L",
        ganjil: { p: Array(8).fill(null), k: Array(10).fill(null), pts: null, pas: null, manualRdm: null },
        genap: { p: Array(8).fill(null), k: Array(8).fill(null), pts: null, pas: null, manualRdm: null }
      };
    });

    state.classes[name] = {
      id: name,
      tingkat,
      name,
      rdmLabel,
      waliKelas,
      sumatifNama: "SUM 1",
      students
    };
    state.settings.tingkat = tingkat;
    state.settings.activeClassId = name;
    saveState();
    document.getElementById("modalAddClass").classList.remove("open");
    renderAll();
    showToast(`Kelas ${name} berhasil dibuat (${students.length} siswa).`);
  });

  // Import Excel (.xlsx) / CSV RDM / Multi-Kelas Roster
  let pendingXlsxWorkbook = null;

  document.getElementById("btnImportCsvModal").addEventListener("click", () => {
    pendingXlsxWorkbook = null;
    document.getElementById("importCsvText").value = "";
    document.getElementById("importCsvFile").value = "";
    document.getElementById("modalImportCsv").classList.add("open");
  });

  document.getElementById("importCsvFile").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    pendingXlsxWorkbook = null;
    if (/\.xlsx$/i.test(file.name)) {
      try {
        const buf = await file.arrayBuffer();
        pendingXlsxWorkbook = await window.SimpleXlsxReader.parseXlsx(buf);
        const totalSheets = pendingXlsxWorkbook.sheetNames.length;
        document.getElementById("importCsvText").value =
          `[FILE EXCEL SIAP DIIMPORT: ${file.name} (${totalSheets} sheet: ${pendingXlsxWorkbook.sheetNames.join(", ")})]\nKlik "Proses Import" untuk mengimpor otomatis.`;
      } catch (err) {
        alert("Gagal membaca file Excel (.xlsx): " + err.message);
      }
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      document.getElementById("importCsvText").value = reader.result;
    };
    reader.readAsText(file);
  });

  function parseCsvRow(line, sep) {
    const out = [];
    let cur = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === sep && !inQuotes) {
        out.push(cur.trim());
        cur = "";
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  }

  function toNumOrNull(val) {
    if (val === null || val === undefined || val === "") return null;
    if (typeof val === "number") return Number.isFinite(val) ? val : null;
    const s = String(val).trim().replace(",", ".");
    if (!s || s === "-" || s.startsWith("#")) return null;
    const n = Number(s);
    return Number.isFinite(n) ? n : null;
  }

  function cleanStudentName(val) {
    return String(val || "")
      .replace(/[\u200B-\u200D\u2060\uFEFF]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function romanPrefixForTingkat(tingkat) {
    if (String(tingkat) === "8") return "VIII";
    if (String(tingkat) === "9") return "IX";
    return "VII";
  }

  function upsertClassStudents(className, newStudents, keepScores) {
    if (!newStudents.length) return 0;
    const key = className.toUpperCase();
    const m = /^([789])([A-Z]+)$/.exec(key);
    const tingkat = m ? m[1] : state.settings.tingkat;
    const letter = m ? m[2] : key;
    const existing = state.classes[key];
    const oldMap = {};
    if (keepScores && existing && Array.isArray(existing.students)) {
      existing.students.forEach((st) => {
        oldMap[cleanStudentName(st.nama).toUpperCase()] = st;
      });
    }

    const merged = newStudents.map((st, idx) => {
      const old = oldMap[cleanStudentName(st.nama).toUpperCase()];
      if (old) {
        return {
          ...old,
          no: idx + 1,
          nis: st.nis || old.nis || "",
          nisn: st.nisn || old.nisn || "",
          idSiswa: st.idSiswa || old.idSiswa || "",
          lp: st.lp || old.lp || "L"
        };
      }
      return { ...st, no: idx + 1 };
    });

    if (existing) {
      existing.students = merged;
    } else {
      state.classes[key] = {
        id: key,
        tingkat,
        name: key,
        rdmLabel: `${romanPrefixForTingkat(tingkat)}.${letter}`,
        waliKelas: `Wali Kelas ${key}`,
        sumatifNama: "SUM 1",
        students: merged
      };
    }
    return merged.length;
  }

  function importDaftarNilaiMatrix(matrix, cls, sem) {
    const daftarHeaderIdx = matrix.findIndex((cols) => {
      const joined = cols.map((c) => String(c || "").toLowerCase()).join("|");
      return joined.includes("nama siswa") && joined.includes("l/p");
    });
    if (daftarHeaderIdx < 0) return false;

    const subLine = matrix[daftarHeaderIdx + 1] || [];
    const kLen = sem === "ganjil" ? 10 : 8;
    const kStartCol = 12;
    const ptsCol = kStartCol + kLen + 1;
    const pasCol = ptsCol + 1;
    const newStudents = [];

    for (let i = daftarHeaderIdx + 2; i < matrix.length; i++) {
      const cols = matrix[i] || [];
      const first = String(cols[0] ?? "").trim();
      if (first && first.toLowerCase().includes("nilai pengetahuan")) break;
      const nama = cleanStudentName(cols[1]);
      if (!/^\d+$/.test(first) || !nama) continue;

      const pArr = Array.from({ length: 8 }, (_, idx) => toNumOrNull(cols[3 + idx]));
      const kArr = Array.from({ length: kLen }, (_, idx) => toNumOrNull(cols[kStartCol + idx]));
      const ptsVal = toNumOrNull(cols[ptsCol]);
      const pasVal = toNumOrNull(cols[pasCol]);

      newStudents.push({
        no: newStudents.length + 1,
        idSiswa: "",
        nis: "",
        nisn: "",
        nama,
        lp: String(cols[2] || "L").trim().toUpperCase().startsWith("P") ? "P" : "L",
        ganjil: sem === "ganjil"
          ? { p: pArr, k: kArr, pts: ptsVal, pas: pasVal, manualRdm: null }
          : { p: Array(8).fill(null), k: Array(10).fill(null), pts: null, pas: null, manualRdm: null },
        genap: sem === "genap"
          ? { p: pArr, k: kArr, pts: ptsVal, pas: pasVal, manualRdm: null }
          : { p: Array(8).fill(null), k: Array(8).fill(null), pts: null, pas: null, manualRdm: null }
      });
    }

    const ketIdx = matrix.findIndex((cols) => {
      const joined = cols.map((c) => String(c || "").toLowerCase()).join("|");
      return joined.includes("nilai pengetahuan") && joined.includes("nilai keterampilan");
    });
    if (ketIdx >= 0) {
      let pRowIdx = 0;
      let kRowIdx = 0;
      for (let i = ketIdx + 1; i < matrix.length; i++) {
        const cols = matrix[i] || [];
        if (/^\d+$/.test(String(cols[0] ?? "").trim())) {
          if (cols[1] && pRowIdx < 8 && String(cols[1]).trim() !== "") {
            state.columnHeaders[sem].pHeaders[pRowIdx] = String(cols[1]).trim();
          }
          pRowIdx++;
        }
        const kNumCell = String(cols[12] ?? "").trim();
        const kDescCell = String(cols[14] || cols[13] || "").trim();
        if (/^\d+$/.test(kNumCell)) {
          if (kRowIdx < kLen && kDescCell) {
            state.columnHeaders[sem].kHeaders[kRowIdx] = kDescCell;
          }
          kRowIdx++;
        }
      }
    }
    if (subLine.length >= 11 && subLine[10]) {
      state.columnHeaders[sem].pShort[7] = String(subLine[10]).trim();
    }

    if (!newStudents.length) return false;
    cls.students = newStudents;
    return newStudents.length;
  }

  function parseMultiClassRosterMatrix(matrix, sheetHint) {
    const blocks = [];
    let currentClass = /^[789][A-Z]+$/i.test(sheetHint || "") ? sheetHint.toUpperCase() : null;
    let currentTingkat = currentClass ? currentClass[0] : null;
    const seqCounterByTingkat = { "7": 0, "8": 0, "9": 0 };
    let mode = null; // "k7" (NO, NAMA, L/P) or "k89" (NO, NIS, NISN, NAMA, JK, ASAL, BARU)
    let curList = [];

    function flushBlock() {
      if (curList.length) {
        blocks.push({ className: currentClass || getActiveClass().name, students: curList });
        curList = [];
      }
    }

    for (let r = 0; r < matrix.length; r++) {
      const cols = matrix[r] || [];
      const firstCell = String(cols[0] ?? "").trim();
      const upperFirst = firstCell.toUpperCase();

      const mK7 = /^DAFTAR\s+NAMA\s+SISWA\s+KELAS\s+([789][A-Z]+)/i.exec(upperFirst);
      if (mK7) {
        flushBlock();
        currentClass = mK7[1].toUpperCase();
        currentTingkat = currentClass[0];
        continue;
      }

      const mK89 = /^DAFTAR\s+SISWA\s+KELAS\s+([789])/i.exec(upperFirst);
      if (mK89) {
        flushBlock();
        currentTingkat = mK89[1];
        currentClass = null;
        continue;
      }

      if (upperFirst === "NO") {
        const c1 = String(cols[1] ?? "").trim().toUpperCase();
        const c3 = String(cols[3] ?? "").trim().toUpperCase();
        if (c1 === "NIS" && c3 === "NAMA") {
          flushBlock();
          mode = "k89";
          if (!currentClass && currentTingkat) {
            const letter = String.fromCharCode(65 + (seqCounterByTingkat[currentTingkat] || 0));
            seqCounterByTingkat[currentTingkat] = (seqCounterByTingkat[currentTingkat] || 0) + 1;
            currentClass = `${currentTingkat}${letter}`;
          } else if (currentClass && currentTingkat && blocks.length > 0) {
            // Multiple NO,NIS headers inside a sheet (e.g. Sheet1 Kelas 8/9)
            const idxNext = seqCounterByTingkat[currentTingkat] || 0;
            currentClass = `${currentTingkat}${String.fromCharCode(65 + idxNext)}`;
            seqCounterByTingkat[currentTingkat] = idxNext + 1;
          } else if (currentTingkat) {
            seqCounterByTingkat[currentTingkat] = Math.max(1, seqCounterByTingkat[currentTingkat] || 0);
          }
          continue;
        }
        if (c1 === "NAMA") {
          flushBlock();
          mode = "k7";
          continue;
        }
      }

      if (/^\d+$/.test(firstCell)) {
        if (mode === "k89") {
          const nama = cleanStudentName(cols[3]);
          if (!nama) continue;
          const lp = String(cols[4] || "L").trim().toUpperCase().startsWith("P") ? "P" : "L";
          curList.push({
            no: curList.length + 1,
            idSiswa: "",
            nis: String(cols[1] ?? "").trim(),
            nisn: String(cols[2] ?? "").trim(),
            nama,
            lp,
            ganjil: { p: Array(8).fill(null), k: Array(10).fill(null), pts: null, pas: null, manualRdm: null },
            genap: { p: Array(8).fill(null), k: Array(8).fill(null), pts: null, pas: null, manualRdm: null }
          });
        } else if (mode === "k7") {
          const nama = cleanStudentName(cols[1]);
          if (!nama) continue;
          const lp = String(cols[2] || "L").trim().toUpperCase().startsWith("P") ? "P" : "L";
          curList.push({
            no: curList.length + 1,
            idSiswa: "",
            nis: "",
            nisn: "",
            nama,
            lp,
            ganjil: { p: Array(8).fill(null), k: Array(10).fill(null), pts: null, pas: null, manualRdm: null },
            genap: { p: Array(8).fill(null), k: Array(8).fill(null), pts: null, pas: null, manualRdm: null }
          });
        }
      }
    }
    flushBlock();
    return blocks;
  }

  document.getElementById("btnProcessImportCsv").addEventListener("click", () => {
    const keepScores = document.getElementById("importKeepScores")?.checked ?? true;
    const cls = getActiveClass();
    const sem = state.settings.semester;

    // A. File Excel (.xlsx) yang sudah dibaca SimpleXlsxReader
    if (pendingXlsxWorkbook) {
      let totalClasses = 0;
      let totalStudents = 0;
      let lastImportedClass = null;

      pendingXlsxWorkbook.sheetNames.forEach((sName) => {
        const matrix = pendingXlsxWorkbook.sheets[sName];
        const blocks = parseMultiClassRosterMatrix(matrix, sName);
        if (blocks.length) {
          blocks.forEach((b) => {
            totalStudents += upsertClassStudents(b.className, b.students, keepScores);
            totalClasses++;
            lastImportedClass = b.className;
          });
        } else {
          const targetClass = /^[789][A-Z]+$/i.test(sName) && state.classes[sName.toUpperCase()]
            ? state.classes[sName.toUpperCase()]
            : cls;
          const count = importDaftarNilaiMatrix(matrix, targetClass, sem);
          if (count) {
            totalStudents += count;
            totalClasses++;
            lastImportedClass = targetClass.name;
          }
        }
      });

      if (!totalStudents) {
        return alert("Tidak ada data siswa yang dikenali dalam file .xlsx.");
      }
      if (lastImportedClass && state.classes[lastImportedClass]) {
        state.settings.activeClassId = lastImportedClass;
        state.settings.tingkat = state.classes[lastImportedClass].tingkat;
      }
      pendingXlsxWorkbook = null;
      saveState();
      document.getElementById("modalImportCsv").classList.remove("open");
      renderAll();
      showToast(`Berhasil mengimpor ${totalStudents} siswa (${totalClasses} rombel) dari Excel!`);
      return;
    }

    // B. Teks CSV / Paste
    const raw = document.getElementById("importCsvText").value.trim();
    if (!raw) return alert("Pilih file Excel/CSV atau tempel daftar siswa terlebih dahulu.");
    const lines = raw.replace(/\r/g, "").split("\n").filter((l) => l.trim() !== "");
    const sampleSep = lines.some((l) => l.includes("\t")) ? "\t" : ",";
    const matrix = lines.map((l) => parseCsvRow(l, sampleSep));

    // 1) Multi-class roster (DAFTAR NAMA SISWA KELAS 7A..7K / DAFTAR SISWA KELAS 8/9)
    const rosterBlocks = parseMultiClassRosterMatrix(matrix, "");
    if (rosterBlocks.length > 0 && rosterBlocks.some((b) => b.className !== cls.name || rosterBlocks.length > 1 || matrix.some((r) => /^NO$/i.test(String(r[0] || "")) && (/^NIS$/i.test(String(r[1] || "")) || /^NAMA$/i.test(String(r[1] || "")))))) {
      let totalStudents = 0;
      rosterBlocks.forEach((b) => {
        totalStudents += upsertClassStudents(b.className, b.students, keepScores);
      });
      if (rosterBlocks.length === 1 && state.classes[rosterBlocks[0].className]) {
        state.settings.activeClassId = rosterBlocks[0].className;
        state.settings.tingkat = state.classes[rosterBlocks[0].className].tingkat;
      }
      saveState();
      document.getElementById("modalImportCsv").classList.remove("open");
      renderAll();
      showToast(`Berhasil mengimpor otomatis ${totalStudents} siswa ke ${rosterBlocks.length} rombel!`);
      return;
    }

    // 2) Format Template Nilai Sumatif RDM (No,ID Siswa,NIS,Nisn,Nama,Nilai)
    const rdmHeaderIdx = matrix.findIndex((cols) => {
      const joined = cols.map((c) => String(c || "").toLowerCase()).join("|");
      return joined.includes("id siswa") && joined.includes("nama");
    });
    if (rdmHeaderIdx >= 0) {
      const newStudents = [];
      for (let i = rdmHeaderIdx + 1; i < matrix.length; i++) {
        const cols = matrix[i];
        if (cols.length < 5 || !cols[4]) continue;
        const nilaiVal = toNumOrNull(cols[5]);
        newStudents.push({
          no: newStudents.length + 1,
          idSiswa: cols[1] || "",
          nis: cols[2] || "",
          nisn: cols[3] || "",
          nama: cleanStudentName(cols[4]),
          lp: "L",
          ganjil: { p: Array(8).fill(null), k: Array(10).fill(null), pts: null, pas: null, manualRdm: sem === "ganjil" ? nilaiVal : null },
          genap: { p: Array(8).fill(null), k: Array(8).fill(null), pts: null, pas: null, manualRdm: sem === "genap" ? nilaiVal : null }
        });
      }
      if (!newStudents.length) return alert("Tidak ada baris siswa valid di Template RDM.");
      upsertClassStudents(cls.name, newStudents, keepScores);
      saveState();
      document.getElementById("modalImportCsv").classList.remove("open");
      renderAll();
      showToast(`Berhasil mengimpor ${newStudents.length} siswa dari Template RDM ke kelas ${cls.name}.`);
      return;
    }

    // 3) Format Template DAFTAR NILAI
    const dnCount = importDaftarNilaiMatrix(matrix, cls, sem);
    if (dnCount) {
      saveState();
      document.getElementById("modalImportCsv").classList.remove("open");
      renderAll();
      showToast(`Berhasil mengimpor ${dnCount} siswa & nilai dari DAFTAR NILAI ke kelas ${cls.name}.`);
      return;
    }

    // 4) Fallback daftar nama biasa / Excel column paste
    const newStudents = [];
    matrix.forEach((cols) => {
      const nama = cols.length >= 3 && /^\d+$/.test(cols[0]) ? cleanStudentName(cols[2] || cols[1]) : cleanStudentName(cols[0]);
      if (!nama || /^(nama|nama siswa|jml|p\s*[:=]|l\s*[:=]|t\s*[:=])$/i.test(nama)) return;
      newStudents.push({
        no: newStudents.length + 1,
        idSiswa: "",
        nis: "",
        nisn: cols.length >= 3 && /^\d{6,}$/.test(cols[1]) ? cols[1] : "",
        nama,
        lp: cols.find((c) => c === "L" || c === "P") || "L",
        ganjil: { p: Array(8).fill(null), k: Array(10).fill(null), pts: null, pas: null, manualRdm: null },
        genap: { p: Array(8).fill(null), k: Array(8).fill(null), pts: null, pas: null, manualRdm: null }
      });
    });

    if (!newStudents.length) return alert("Tidak ada baris siswa yang valid ditemukan.");
    upsertClassStudents(cls.name, newStudents, keepScores);
    saveState();
    document.getElementById("modalImportCsv").classList.remove("open");
    renderAll();
    showToast(`Berhasil mengimpor ${newStudents.length} siswa ke kelas ${cls.name}.`);
  });

  // ================= EXPORT CSV RDM =================
  function csvCell(v) {
    const s = String(v ?? "");
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }

  document.getElementById("btnDownloadRdmCsv").addEventListener("click", () => {
    const cls = getActiveClass();
    const s = state.settings;
    const sem = s.semester;
    const rows = computeAllStudents(cls, sem, s);
    const sumName = cls.sumatifNama || "SUM 1";
    const kelasMapel = `${cls.rdmLabel || cls.name}/${s.bidangStudi}`;
    const materiStr = getMateriSummaryString();

    const csvLines = [
      ["Template Nilai Sumatif", "", "", "", "", ""],
      ["Nama", sumName, "", "Kelas/Mapel:", kelasMapel, ""],
      ["Materi", materiStr, "", "", "", ""],
      ["", "", "", "", "", ""],
      ["KKTP", s.kktp, "", "", "", ""],
      ["No", "ID Siswa", "NIS", "Nisn", "Nama", "Nilai"]
    ];

    rows.forEach((r, idx) => {
      const st = r.student;
      csvLines.push([
        idx + 1,
        st.idSiswa || "",
        st.nis || "",
        st.nisn || "",
        st.nama,
        r.rdmFinal !== null ? r.rdmFinal : ""
      ]);
    });

    const csvText = "\uFEFF" + csvLines.map((line) => line.map(csvCell).join(",")).join("\r\n");
    const blob = new Blob([csvText], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Template_RDM_${cls.name}_${sem}_${s.bidangStudi.replace(/\s+/g, "_")}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast("CSV Template Nilai Sumatif RDM berhasil diunduh.");
  });

  // ================= EXPORT EXCEL (.xlsx) =================
  function exportFullWorkbook() {
    const cls = getActiveClass();
    const s = state.settings;
    const sem = s.semester;
    const rows = computeAllStudents(cls, sem, s);
    const kktp = Number(s.kktp) || 75;
    const pHeaders = state.columnHeaders[sem].pHeaders;
    const kCount = sem === "ganjil" ? 10 : 8;
    const kHeaders = state.columnHeaders[sem].kHeaders.slice(0, kCount);

    // Sheet 1: Identitas & Materi
    const materiGanjil = state.curriculum[s.tingkat].ganjil;
    const materiGenap = state.curriculum[s.tingkat].genap;
    const s1Rows = [
      [{ v: s.appTitle, s: 2 }],
      ["Nama Madrasah", s.madrasahName],
      ["Alamat", s.madrasahAddress],
      ["Tahun Pelajaran", s.tahunPelajaran],
      ["Tingkat / Kelas", `Kelas ${s.tingkat} MTs / Rombel ${cls.name}`],
      ["Semester Aktif", sem === "ganjil" ? "Ganjil (Bab 1-3)" : "Genap (Bab 4-6)"],
      ["Bidang Studi", s.bidangStudi],
      ["KKTP / KKM", kktp],
      ["Guru Mata Pelajaran", `${s.namaGuru} (NIP. ${s.nipGuru})`],
      ["Wali Kelas", cls.waliKelas || "-"],
      ["Kepala Madrasah", `${s.namaKamad} (NIP. ${s.nipKamad})`],
      [],
      [{ v: `MATERI KURIKULUM BAHASA ARAB KELAS ${s.tingkat} MTs`, s: 2 }],
      [{ v: "Semester", s: 1 }, { v: "Bab", s: 1 }, { v: "Judul Arab", s: 1 }, { v: "Judul Indonesia", s: 1 }, { v: "Materi Pokok", s: 1 }],
      ...materiGanjil.map((m) => ["Ganjil", m.bab, m.arab, m.indo, m.materiPokok]),
      ...materiGenap.map((m) => ["Genap", m.bab, m.arab, m.indo, m.materiPokok])
    ];

    // Sheet 2: Daftar Nilai Lengkap (Selaras Template DAFTAR NILAI)
    const pShort = state.columnHeaders[sem].pShort || window.ARABIC_PLUS_DATA.defaultColumns[sem].pShort;
    const kShort = state.columnHeaders[sem].kShort || window.ARABIC_PLUS_DATA.defaultColumns[sem].kShort;
    const s2Header = [
      "No", "Nama Siswa", "L/P",
      ...pShort.slice(0, pHeaders.length).map((lbl) => `P-${lbl}`), "Rata P",
      ...kShort.slice(0, kCount).map((lbl) => `K-${lbl}`), "Rata K",
      "PTS", sem === "ganjil" ? "PAS" : "PAT",
      "Rapot P", "Rapot K",
      "Hasil Rumus", "Nilai RDM Final"
    ];
    const s2Rows = [
      [{ v: `DAFTAR NILAI ${s.bidangStudi.toUpperCase()} - KELAS ${cls.name} (${sem.toUpperCase()})`, s: 2 }],
      [{ v: `${s.madrasahName} | TAHUN PELAJARAN ${s.tahunPelajaran}`, s: 4 }],
      s2Header.map((h) => ({ v: h, s: 1 })),
      ...rows.map((r, idx) => {
        const d = r.student[sem];
        return [
          idx + 1,
          r.student.nama,
          r.student.lp || "-",
          ...pHeaders.map((_, i) => d.p[i] ?? ""),
          r.avgP !== null ? Number(r.avgP.toFixed(2)) : "",
          ...kHeaders.map((_, i) => d.k[i] ?? ""),
          r.avgK !== null ? Number(r.avgK.toFixed(2)) : "",
          d.pts ?? "",
          d.pas ?? "",
          r.avgP !== null ? Math.round(r.avgP) : "",
          r.avgK !== null ? Math.round(r.avgK) : "",
          r.autoRounded ?? "",
          { v: r.rdmFinal ?? "", s: 3 }
        ];
      }),
      [],
      [{ v: "KETERANGAN PENGETAHUAN", s: 1 }, { v: "MATERI / KD", s: 1 }, "", { v: "KETERANGAN KETERAMPILAN", s: 1 }, { v: "URAIAN", s: 1 }],
      ...Array.from({ length: Math.max(pHeaders.length, kCount) }, (_, i) => [
        i < pHeaders.length ? pShort[i] : "",
        i < pHeaders.length ? pHeaders[i] : "",
        "",
        i < kCount ? kShort[i] : "",
        i < kCount ? kHeaders[i] : ""
      ])
    ];

    // Sheet 3: Rekap Rapor
    const s3Header = ["No", "NIS", "NISN", "Nama Siswa", "L/P", "Rata P", "Rata K", "UTS", "UAS", "Nilai Rapor (RDM)", "Predikat", "Keterangan", "Deskripsi Capaian"];
    const s3Rows = [
      [{ v: `REKAP NILAI RAPOR ${s.bidangStudi.toUpperCase()} - KELAS ${cls.name}`, s: 2 }],
      [{ v: `${s.madrasahName} | TP ${s.tahunPelajaran} | Semester ${sem.toUpperCase()}`, s: 4 }],
      s3Header.map((h) => ({ v: h, s: 1 })),
      ...rows.map((r, idx) => {
        const pred = getPredicate(r.rdmFinal, kktp);
        return [
          idx + 1,
          r.student.nis || "",
          r.student.nisn || "",
          r.student.nama,
          r.student.lp || "-",
          r.avgP !== null ? Number(r.avgP.toFixed(1)) : "",
          r.avgK !== null ? Number(r.avgK.toFixed(1)) : "",
          r.pts ?? "",
          r.uas ?? "",
          { v: r.rdmFinal ?? "", s: 3 },
          pred.grade,
          pred.label,
          buildCompetencyDescription(r.rdmFinal, r.student.nama)
        ];
      })
    ];

    // Sheet 4: Export RDM (Satu Nilai untuk Harian & ASAS + Format Template Sumatif)
    const s4Rows = [
      ["Template Nilai Sumatif", "", "", "", "", "", "", ""],
      ["Nama", cls.sumatifNama || "SUM 1", "", "Kelas/Mapel:", `${cls.rdmLabel || cls.name}/${s.bidangStudi}`, "", "", ""],
      ["Materi", getMateriSummaryString(), "", "", "", "", "", ""],
      ["KKTP", kktp, "", "", "", "", "", ""],
      [
        { v: "No", s: 1 },
        { v: "ID Siswa", s: 1 },
        { v: "NIS", s: 1 },
        { v: "Nisn", s: 1 },
        { v: "Nama", s: 1 },
        { v: "Nilai", s: 1 },
        { v: "Nilai Harian (RDM)", s: 1 },
        { v: "Nilai ASAS (RDM)", s: 1 }
      ],
      ...rows.map((r, idx) => {
        const v = r.rdmFinal ?? "";
        return [
          idx + 1,
          r.student.idSiswa || "",
          r.student.nis || "",
          r.student.nisn || "",
          r.student.nama,
          { v, s: 3 },
          { v, s: 3 },
          { v, s: 3 }
        ];
      })
    ];

    window.SimpleXlsx.exportWorkbook(
      [
        { name: "Identitas_Materi", rows: s1Rows, colWidths: [22, 34, 28, 30, 50] },
        { name: "Daftar_Nilai", rows: s2Rows, colWidths: [5, 30, 5, ...Array(pHeaders.length + 1 + kCount + 7).fill(11)] },
        { name: "Rekap_Rapor", rows: s3Rows, colWidths: [5, 11, 13, 30, 5, 9, 9, 9, 9, 14, 9, 18, 52] },
        { name: "Export_RDM_Sumatif", rows: s4Rows, colWidths: [5, 38, 11, 13, 30, 12, 18, 18] }
      ],
      `ARABIC_PLUS_RDM_${cls.name}_${sem}.xlsx`
    );
    showToast("Workbook Excel (.xlsx) berhasil diunduh.");
  }

  document.getElementById("btnQuickExportXlsx").addEventListener("click", exportFullWorkbook);
  document.getElementById("btnExportLegerXlsx").addEventListener("click", exportFullWorkbook);
  document.getElementById("btnDownloadFullXlsx").addEventListener("click", exportFullWorkbook);

  // Backup & Restore JSON
  document.getElementById("btnExportBackupJson").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Backup_ARABIC_PLUS_RDM_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast("Backup JSON berhasil diunduh.");
  });

  document.getElementById("btnRestoreBackupJson").addEventListener("click", () => {
    document.getElementById("restoreJsonInput").click();
  });

  document.getElementById("restoreJsonInput").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!parsed.settings || !parsed.classes || !parsed.curriculum) {
          throw new Error("Format tidak valid");
        }
        state = parsed;
        saveState();
        renderAll();
        showToast("Backup berhasil dipulihkan.");
      } catch (err) {
        alert("File backup JSON tidak valid.");
      }
    };
    reader.readAsText(file);
  });

  document.getElementById("btnResetAllData").addEventListener("click", () => {
    if (!confirm("Yakin reset seluruh data ke kondisi awal (Kelas 7J, 8A, 9A & Kurikulum baku)?")) return;
    localStorage.removeItem(STORAGE_KEY);
    state = loadState();
    saveState();
    renderAll();
    showToast("Semua data berhasil direset ke kondisi awal.");
  });

  // Init
  renderAll();
})();
