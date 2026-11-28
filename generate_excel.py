import json
import re
from pathlib import Path
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.drawing.image import Image as XLImage


def load_js_data():
    text = Path("data.js").read_text(encoding="utf-8")
    # Extract object literal assigned to window.ARABIC_PLUS_DATA = { ... };
    m = re.search(r"window\.ARABIC_PLUS_DATA\s*=\s*(\{.*\})\s*;?\s*$", text, re.S)
    if not m:
        raise ValueError("Could not parse data.js")
    # Convert JS object keys / comments into valid JSON using node
    import subprocess
    res = subprocess.run(
        ["node", "-e", "const window={}; require('./data.js'); process.stdout.write(JSON.stringify(window.ARABIC_PLUS_DATA));"],
        capture_output=True,
        text=True,
        encoding="utf-8",
        check=True,
    )
    return json.loads(res.stdout)


def make_styles():
    thin = Side(border_style="thin", color="CBD5E1")
    med = Side(border_style="medium", color="065F46")
    border_cell = Border(left=thin, right=thin, top=thin, bottom=thin)
    border_box = Border(left=med, right=med, top=med, bottom=med)

    return {
        "title": Font(name="Calibri", size=14, bold=True, color="064E3B"),
        "subtitle": Font(name="Calibri", size=11, bold=True, color="047857"),
        "sec_head": Font(name="Calibri", size=11, bold=True, color="FFFFFF"),
        "tbl_head": Font(name="Calibri", size=10, bold=True, color="FFFFFF"),
        "bold": Font(name="Calibri", size=10, bold=True, color="111827"),
        "normal": Font(name="Calibri", size=10, color="1E293B"),
        "arab": Font(name="Traditional Arabic", size=13, color="064E3B"),
        "rdm_val": Font(name="Calibri", size=10, bold=True, color="1E3A8A"),
        "fill_emerald": PatternFill("solid", fgColor="065F46"),
        "fill_teal": PatternFill("solid", fgColor="0F766E"),
        "fill_gold": PatternFill("solid", fgColor="B45309"),
        "fill_blue": PatternFill("solid", fgColor="1E3A8A"),
        "fill_soft_green": PatternFill("solid", fgColor="ECFDF5"),
        "fill_soft_blue": PatternFill("solid", fgColor="EFF6FF"),
        "fill_soft_gold": PatternFill("solid", fgColor="FEF3C7"),
        "fill_zebra": PatternFill("solid", fgColor="F8FAFC"),
        "border": border_cell,
        "border_box": border_box,
        "center": Alignment(horizontal="center", vertical="center", wrap_text=True),
        "left": Alignment(horizontal="left", vertical="center", wrap_text=True),
        "right": Alignment(horizontal="right", vertical="center"),
    }


def build_workbook():
    data = load_js_data()
    s = data["defaultSettings"]
    curr = data["defaultCurriculum"]
    cols_def = data["defaultColumns"]
    cls7j = data["classes"]["7J"]

    wb = openpyxl.Workbook()
    st = make_styles()

    # ==========================================================
    # 1. SHEET 01_IDENTITAS_SETTING
    # ==========================================================
    ws1 = wb.active
    ws1.title = "01_IDENTITAS_SETTING"
    ws1.views.sheetView[0].showGridLines = True

    ws1["B2"] = "APLIKASI OTOMATISASI NILAI BAHASA ARAB & RDM TINGKAT TSANAWIYAH"
    ws1["B2"].font = st["title"]
    ws1["B3"] = "ARABIC PLUS RDM — MADRASAH TSANAWIYAH (KELAS 7, 8, DAN 9)"
    ws1["B3"].font = st["subtitle"]

    icon_path = Path("app-icon.png")
    if icon_path.exists():
        xl_logo = XLImage(str(icon_path))
        xl_logo.width = 58
        xl_logo.height = 58
        ws1.add_image(xl_logo, "A2")
        ws1.row_dimensions[2].height = 24
        ws1.row_dimensions[3].height = 22

    ident_rows = [
        ("Judul Aplikasi", s["appTitle"]),
        ("Nama Madrasah", s["madrasahName"]),
        ("Alamat Madrasah", s["madrasahAddress"]),
        ("Tahun Pelajaran", s["tahunPelajaran"]),
        ("Tingkat Kelas (7 / 8 / 9)", 7),
        ("Nama Kelas / Rombel", cls7j["name"]),
        ("Label Kelas RDM", cls7j["rdmLabel"]),
        ("Semester Aktif", "Ganjil"),
        ("Bidang Studi", s["bidangStudi"]),
        ("KKTP / KKM", s["kktp"]),
        ("Nama Guru Mata Pelajaran", s["namaGuru"]),
        ("NIP Guru", s["nipGuru"]),
        ("Nama Wali Kelas", cls7j["waliKelas"]),
        ("Nama Kepala Madrasah", s["namaKamad"]),
        ("NIP Kepala Madrasah", s["nipKamad"]),
        ("Tempat & Tanggal Rapor", s["tempatTanggal"]),
    ]

    ws1["B5"] = "A. IDENTITAS MADRASAH & PENDIDIK"
    ws1["B5"].font = st["sec_head"]
    ws1["B5"].fill = st["fill_emerald"]
    ws1["C5"].fill = st["fill_emerald"]

    for idx, (label, val) in enumerate(ident_rows, start=6):
        ws1[f"B{idx}"] = label
        ws1[f"B{idx}"].font = st["bold"]
        ws1[f"B{idx}"].fill = st["fill_soft_green"]
        ws1[f"B{idx}"].border = st["border"]
        ws1[f"B{idx}"].alignment = st["left"]

        ws1[f"C{idx}"] = val
        ws1[f"C{idx}"].font = st["normal"]
        ws1[f"C{idx}"].border = st["border"]
        ws1[f"C{idx}"].alignment = st["left"]

    # Highlight dropdown cells
    for r in (10, 11, 13):  # Tingkat (C10), Rombel (C11), Semester (C13)
        ws1[f"C{r}"].fill = st["fill_soft_gold"]
        ws1[f"C{r}"].font = st["bold"]

    ws1["C12"] = '=IFERROR(INDEX(\'07_MASTER_DATA_SISWA\'!$K$5:$K$37,MATCH(C11,\'07_MASTER_DATA_SISWA\'!$J$5:$J$37,0)),C11)'

    dv_tingkat = DataValidation(type="list", formula1='"7,8,9"', allow_blank=False)
    ws1.add_data_validation(dv_tingkat)
    dv_tingkat.add("C10")

    dv_kelas = DataValidation(type="list", formula1="='07_MASTER_DATA_SISWA'!$J$5:$J$37", allow_blank=False)
    ws1.add_data_validation(dv_kelas)
    dv_kelas.add("C11")

    dv_sem = DataValidation(type="list", formula1='"Ganjil,Genap"', allow_blank=False)
    ws1.add_data_validation(dv_sem)
    dv_sem.add("C13")

    # Right block: Formula Settings
    ws1["E5"] = "B. PENGATURAN RUMUS NILAI RDM (1 NILAI)"
    ws1["E5"].font = st["sec_head"]
    ws1["E5"].fill = st["fill_blue"]
    ws1["F5"].fill = st["fill_blue"]

    formula_rows = [
        ("Bobot Pengetahuan (%)", s["weightP"]),
        ("Bobot Keterampilan (%)", s["weightK"]),
        ("Bobot UTS / PTS (%)", s["weightPTS"]),
        ("Bobot UAS / PAS / ASAS (%)", s["weightPAS"]),
        ("Aktifkan Katrol Minimum? (Ya/Tidak)", "Tidak"),
        ("Batas Minimum Katrol (Floor)", 85),
    ]
    for idx, (label, val) in enumerate(formula_rows, start=6):
        ws1[f"E{idx}"] = label
        ws1[f"E{idx}"].font = st["bold"]
        ws1[f"E{idx}"].fill = st["fill_soft_blue"]
        ws1[f"E{idx}"].border = st["border"]
        ws1[f"F{idx}"] = val
        ws1[f"F{idx}"].font = st["bold"]
        ws1[f"F{idx}"].border = st["border"]
        ws1[f"F{idx}"].alignment = st["center"]

    dv_katrol = DataValidation(type="list", formula1='"Ya,Tidak"', allow_blank=False)
    ws1.add_data_validation(dv_katrol)
    dv_katrol.add("F10")

    ws1["E13"] = "PETUNJUK SINGKAT:"
    ws1["E13"].font = st["bold"]
    notes = [
        "1. Pilih Tingkat (7/8/9), Rombel (7A-9K di C11), & Semester (Ganjil/Genap).",
        "2. Nama Siswa, L/P, NIS & NISN otomatis tertarik dari sheet 07_MASTER_DATA_SISWA sesuai pilihan Rombel C11.",
        "3. Cek / ubah Materi Bab 1-3 (Ganjil) & Bab 4-6 (Genap) di sheet 02_MATERI_KURIKULUM.",
        "4. Input nilai Pengetahuan, Keterampilan, UTS, & UAS di sheet 03_NILAI_GANJIL / 04_NILAI_GENAP.",
        "5. Nilai Rapor RDM (1 nilai bulat) otomatis terhitung & mengisi Harian serta ASAS dengan 1 nilai yang sama."
    ]
    for off, n in enumerate(notes, start=14):
        ws1[f"E{off}"] = n
        ws1[f"E{off}"].font = st["normal"]

    ws1.column_dimensions["A"].width = 10
    ws1.column_dimensions["B"].width = 30
    ws1.column_dimensions["C"].width = 50
    ws1.column_dimensions["D"].width = 4
    ws1.column_dimensions["E"].width = 36
    ws1.column_dimensions["F"].width = 16

    # ==========================================================
    # 2. SHEET 02_MATERI_KURIKULUM
    # ==========================================================
    ws2 = wb.create_sheet("02_MATERI_KURIKULUM")
    ws2["A1"] = "KURIKULUM & MATERI BAHASA ARAB TINGKAT TSANAWIYAH (KELAS 7, 8, 9)"
    ws2["A1"].font = st["title"]
    ws2["A2"] = "Silakan edit materi di bawah ini. Bab 1-3 untuk Semester Ganjil dan Bab 4-6 untuk Semester Genap."
    ws2["A2"].font = st["normal"]

    m_headers = ["Kunci", "Tingkat", "Semester", "Bab", "Materi (Bahasa Arab)", "Judul Bab (Indonesia)", "Materi Pokok & Kaidah", "Tujuan Pembelajaran"]
    for c_idx, h in enumerate(m_headers, start=1):
        cell = ws2.cell(row=4, column=c_idx, value=h)
        cell.font = st["tbl_head"]
        cell.fill = st["fill_emerald"]
        cell.alignment = st["center"]
        cell.border = st["border"]

    r_cur = 5
    for tingkat in ("7", "8", "9"):
        for sem_key, sem_label in (("ganjil", "Ganjil"), ("genap", "Genap")):
            for item in curr[tingkat][sem_key]:
                ws2.cell(row=r_cur, column=1, value=f"{tingkat}-{sem_label}-{item['bab']}").alignment = st["center"]
                ws2.cell(row=r_cur, column=2, value=int(tingkat)).alignment = st["center"]
                ws2.cell(row=r_cur, column=3, value=sem_label).alignment = st["center"]
                ws2.cell(row=r_cur, column=4, value=item["bab"]).alignment = st["center"]
                c_arab = ws2.cell(row=r_cur, column=5, value=item["arab"])
                c_arab.font = st["arab"]
                c_arab.alignment = st["right"]
                ws2.cell(row=r_cur, column=6, value=item["indo"]).alignment = st["left"]
                ws2.cell(row=r_cur, column=7, value=item["materiPokok"]).alignment = st["left"]
                ws2.cell(row=r_cur, column=8, value=item["tujuanPembelajaran"]).alignment = st["left"]
                for col_i in range(1, 9):
                    c = ws2.cell(row=r_cur, column=col_i)
                    c.border = st["border"]
                    if col_i != 5:
                        c.font = st["normal"]
                    if sem_label == "Genap":
                        c.fill = st["fill_zebra"]
                ws2.row_dimensions[r_cur].height = 30
                r_cur += 1

    # Active Materi Summary Block (rows 25..29)
    ws2["B25"] = "MATERI AKTIF SESUAI PILIHAN DI SHEET 01_IDENTITAS_SETTING"
    ws2["B25"].font = st["subtitle"]
    for idx_b in range(3):
        row_b = 26 + idx_b
        bab_expr = f'IF(\'01_IDENTITAS_SETTING\'!$C$13="Ganjil","Bab {idx_b+1}","Bab {idx_b+4}")'
        key_expr = f'\'01_IDENTITAS_SETTING\'!$C$10&"-"&\'01_IDENTITAS_SETTING\'!$C$13&"-"&{bab_expr}'
        ws2.cell(row=row_b, column=2, value=f"={bab_expr}").font = st["bold"]
        ws2.cell(row=row_b, column=3, value=f"=INDEX($E$5:$E$22,MATCH({key_expr},$A$5:$A$22,0))").font = st["arab"]
        ws2.cell(row=row_b, column=4, value=f"=INDEX($F$5:$F$22,MATCH({key_expr},$A$5:$A$22,0))").font = st["normal"]
        for c_i in (2, 3, 4):
            ws2.cell(row=row_b, column=c_i).border = st["border"]

    ws2["B29"] = "Ringkasan Materi RDM (Arab):"
    ws2["B29"].font = st["bold"]
    ws2["C29"] = '=C26&" ، "&C27&" ، "&C28'
    ws2["C29"].font = st["arab"]
    ws2["D29"] = '=D26&", "&D27&", "&D28'
    ws2["D29"].font = st["normal"]

    m_widths = [14, 9, 10, 8, 28, 30, 42, 46]
    for idx, w in enumerate(m_widths, start=1):
        ws2.column_dimensions[get_column_letter(idx)].width = w

    # ==========================================================
    # HELPER BUILD GRADE SHEETS (03_NILAI_GANJIL & 04_NILAI_GENAP)
    # Selaras kolom A..AA template DAFTAR NILAI yang diupload
    # ==========================================================
    def build_grade_sheet(sheet_name, sem_key, sem_label, k_count):
        ws = wb.create_sheet(sheet_name)
        ws.views.sheetView[0].showGridLines = True
        p_short = cols_def[sem_key]["pShort"]
        p_headers = cols_def[sem_key]["pHeaders"]
        k_short = cols_def[sem_key]["kShort"][:k_count]
        k_headers = cols_def[sem_key]["kHeaders"][:k_count]

        # Kop sesuai template DAFTAR NILAI (baris 1-5)
        ws["A1"] = "DAFTAR NILAI"
        ws["A1"].font = st["title"]
        ws["A2"] = "='01_IDENTITAS_SETTING'!$C$7"
        ws["A2"].font = st["subtitle"]
        ws["A3"] = '="TAHUN PELAJARAN "&\'01_IDENTITAS_SETTING\'!$C$9'
        ws["A3"].font = st["bold"]
        ws["A4"] = "='01_IDENTITAS_SETTING'!$C$8"
        ws["A4"].font = st["normal"]

        ws["A5"] = '="Kelas : "&\'01_IDENTITAS_SETTING\'!$C$11'
        ws["A5"].font = st["bold"]
        ws["E5"] = f"Semester : {sem_label}"
        ws["E5"].font = st["bold"]
        ws["M5"] = '="Bidang Studi : "&\'01_IDENTITAS_SETTING\'!$C$14'
        ws["M5"].font = st["bold"]
        ws["W5"] = '="KKTP : "&\'01_IDENTITAS_SETTING\'!$C$15'
        ws["W5"].font = st["bold"]

        # Column mapping (identical A..AA to uploaded template + automation tail AB..AG):
        # 1(A):No, 2(B):Nama Siswa, 3(C):L/P
        # 4..11(D..K): P1..P6, UH/AM, ASAS/8
        # 12(L): Rata P
        # 13..(12+k_count): K1..Kk_count
        # 13+k_count: Rata K
        # 14+k_count: PTS
        # 15+k_count: PAS/PAT
        # 16+k_count: Rapot P
        # 17+k_count: Rapot K
        # 18+k_count: Hasil Rumus
        # 19+k_count: Penyesuaian Manual
        # 20+k_count: Nilai RDM (1 Nilai)
        # 21+k_count: NIS
        # 22+k_count: NISN
        # 23+k_count: ID Siswa (RDM)
        c_p_start = 4
        c_p_end = 11
        c_rata_p = 12
        c_k_start = 13
        c_k_end = 12 + k_count
        c_rata_k = 13 + k_count
        c_pts = 14 + k_count
        c_pas = 15 + k_count
        c_rapot_p = 16 + k_count
        c_rapot_k = 17 + k_count
        c_rumus = 18 + k_count
        c_manual = 19 + k_count
        c_rdm = 20 + k_count
        c_nis = 21 + k_count
        c_nisn = 22 + k_count
        c_id = 23 + k_count

        # Group headers row 6-7
        for col_i, title_txt in ((1, "No"), (2, "Nama Siswa"), (3, "L/P")):
            ws.merge_cells(start_row=6, start_column=col_i, end_row=7, end_column=col_i)
            cell = ws.cell(row=6, column=col_i, value=title_txt)
            cell.font, cell.fill, cell.alignment = st["tbl_head"], st["fill_emerald"], st["center"]

        ws.merge_cells(start_row=6, start_column=c_p_start, end_row=6, end_column=c_p_end)
        cp = ws.cell(row=6, column=c_p_start, value="Penilaian Pengetahuan (P)")
        cp.font, cp.fill, cp.alignment = st["tbl_head"], st["fill_emerald"], st["center"]

        ws.merge_cells(start_row=6, start_column=c_rata_p, end_row=7, end_column=c_rata_p)
        crp = ws.cell(row=6, column=c_rata_p, value="Rata")
        crp.font, crp.fill, crp.alignment = st["tbl_head"], st["fill_emerald"], st["center"]

        ws.merge_cells(start_row=6, start_column=c_k_start, end_row=6, end_column=c_k_end)
        ck = ws.cell(row=6, column=c_k_start, value="Penilaian Keterampilan (K)")
        ck.font, ck.fill, ck.alignment = st["tbl_head"], st["fill_teal"], st["center"]

        ws.merge_cells(start_row=6, start_column=c_rata_k, end_row=7, end_column=c_rata_k)
        crk = ws.cell(row=6, column=c_rata_k, value="Rata")
        crk.font, crk.fill, crk.alignment = st["tbl_head"], st["fill_teal"], st["center"]

        ws.merge_cells(start_row=6, start_column=c_pts, end_row=7, end_column=c_pts)
        cpts = ws.cell(row=6, column=c_pts, value="PTS")
        cpts.font, cpts.fill, cpts.alignment = st["tbl_head"], st["fill_gold"], st["center"]

        ws.merge_cells(start_row=6, start_column=c_pas, end_row=7, end_column=c_pas)
        cpas = ws.cell(row=6, column=c_pas, value="PAS" if sem_key == "ganjil" else "PAT")
        cpas.font, cpas.fill, cpas.alignment = st["tbl_head"], st["fill_gold"], st["center"]

        ws.merge_cells(start_row=6, start_column=c_rapot_p, end_row=6, end_column=c_rapot_k)
        crap = ws.cell(row=6, column=c_rapot_p, value="Rapot")
        crap.font, crap.fill, crap.alignment = st["tbl_head"], st["fill_blue"], st["center"]

        tail_cols = [
            (c_rumus, "Hasil Rumus", st["fill_blue"]),
            (c_manual, "Penyesuaian Manual", st["fill_blue"]),
            (c_rdm, "Nilai RDM (1 Nilai)", st["fill_blue"]),
            (c_nis, "NIS", st["fill_emerald"]),
            (c_nisn, "NISN", st["fill_emerald"]),
            (c_id, "ID Siswa (RDM)", st["fill_emerald"]),
        ]
        for col_i, title_txt, fill_c in tail_cols:
            ws.merge_cells(start_row=6, start_column=col_i, end_row=7, end_column=col_i)
            c = ws.cell(row=6, column=col_i, value=title_txt)
            c.font, c.fill, c.alignment = st["tbl_head"], fill_c, st["center"]

        # Subheaders row 7
        for idx, lbl in enumerate(p_short):
            c = ws.cell(row=7, column=c_p_start + idx, value=lbl)
            c.font, c.fill, c.alignment = st["tbl_head"], st["fill_emerald"], st["center"]
        for idx, lbl in enumerate(k_short):
            c = ws.cell(row=7, column=c_k_start + idx, value=lbl)
            c.font, c.fill, c.alignment = st["tbl_head"], st["fill_teal"], st["center"]

        crp_p = ws.cell(row=7, column=c_rapot_p, value="P")
        crp_p.font, crp_p.fill, crp_p.alignment = st["tbl_head"], st["fill_blue"], st["center"]
        crp_k = ws.cell(row=7, column=c_rapot_k, value="K")
        crp_k.font, crp_k.fill, crp_k.alignment = st["tbl_head"], st["fill_blue"], st["center"]

        for r_h in (6, 7):
            for c_i in range(1, c_id + 1):
                ws.cell(row=r_h, column=c_i).border = st["border"]
        ws.row_dimensions[6].height = 24
        ws.row_dimensions[7].height = 22

        # Populate 40 student rows (rows 8..47)
        # Nama, L/P, NIS, NISN otomatis tertarik via INDEX/MATCH dari 07_MASTER_DATA_SISWA sesuai C11
        master_rng_end = 1500
        max_rows = 40
        for idx in range(max_rows):
            r = 8 + idx
            key_expr = f'\'01_IDENTITAS_SETTING\'!$C$11&"-"&A{r}'
            ws.cell(row=r, column=1, value=idx + 1)
            ws.cell(
                row=r,
                column=2,
                value=f'=IFERROR(INDEX(\'07_MASTER_DATA_SISWA\'!$G$5:$G${master_rng_end},MATCH({key_expr},\'07_MASTER_DATA_SISWA\'!$A$5:$A${master_rng_end},0)),"")'
            )
            ws.cell(
                row=r,
                column=3,
                value=f'=IFERROR(INDEX(\'07_MASTER_DATA_SISWA\'!$H$5:$H${master_rng_end},MATCH({key_expr},\'07_MASTER_DATA_SISWA\'!$A$5:$A${master_rng_end},0)),"")'
            )
            ws.cell(
                row=r,
                column=c_nis,
                value=f'=IFERROR(INDEX(\'07_MASTER_DATA_SISWA\'!$E$5:$E${master_rng_end},MATCH({key_expr},\'07_MASTER_DATA_SISWA\'!$A$5:$A${master_rng_end},0)),"")'
            )
            ws.cell(
                row=r,
                column=c_nisn,
                value=f'=IFERROR(INDEX(\'07_MASTER_DATA_SISWA\'!$F$5:$F${master_rng_end},MATCH({key_expr},\'07_MASTER_DATA_SISWA\'!$A$5:$A${master_rng_end},0)),"")'
            )

            if idx < len(cls7j["students"]):
                stu = cls7j["students"][idx]
                sd = stu[sem_key]
                for p_i in range(8):
                    v = sd["p"][p_i] if p_i < len(sd["p"]) else None
                    if v is not None:
                        ws.cell(row=r, column=c_p_start + p_i, value=v)
                for k_i in range(k_count):
                    v = sd["k"][k_i] if k_i < len(sd["k"]) else None
                    if v is not None:
                        ws.cell(row=r, column=c_k_start + k_i, value=v)
                if sd["pts"] is not None:
                    ws.cell(row=r, column=c_pts, value=sd["pts"])
                if sd["pas"] is not None:
                    ws.cell(row=r, column=c_pas, value=sd["pas"])
                if sd["manualRdm"] is not None:
                    ws.cell(row=r, column=c_manual, value=sd["manualRdm"])
                ws.cell(row=r, column=c_id, value=stu.get("idSiswa", ""))

            # Live Formulas
            p_rng = f"{get_column_letter(c_p_start)}{r}:{get_column_letter(c_p_end)}{r}"
            k_rng = f"{get_column_letter(c_k_start)}{r}:{get_column_letter(c_k_end)}{r}"
            rp_col = get_column_letter(c_rata_p)
            rk_col = get_column_letter(c_rata_k)
            pts_col = get_column_letter(c_pts)
            pas_col = get_column_letter(c_pas)
            rumus_col = get_column_letter(c_rumus)
            man_col = get_column_letter(c_manual)

            ws.cell(row=r, column=c_rata_p, value=f'=IF(COUNT({p_rng})=0,"",AVERAGE({p_rng}))')
            ws.cell(row=r, column=c_rata_p).number_format = "0.0"

            ws.cell(row=r, column=c_rata_k, value=f'=IF(COUNT({k_rng})=0,"",AVERAGE({k_rng}))')
            ws.cell(row=r, column=c_rata_k).number_format = "0.0"

            # Rapot P & K (pembulatan Rata P & Rata K)
            ws.cell(row=r, column=c_rapot_p, value=f'=IF({rp_col}{r}="","",ROUND({rp_col}{r},0))')
            ws.cell(row=r, column=c_rapot_p).number_format = "0"
            ws.cell(row=r, column=c_rapot_k, value=f'=IF({rk_col}{r}="","",ROUND({rk_col}{r},0))')
            ws.cell(row=r, column=c_rapot_k).number_format = "0"

            w_p = "'01_IDENTITAS_SETTING'!$F$6"
            w_k = "'01_IDENTITAS_SETTING'!$F$7"
            w_pts = "'01_IDENTITAS_SETTING'!$F$8"
            w_pas = "'01_IDENTITAS_SETTING'!$F$9"

            num_expr = (
                f'IF({rp_col}{r}="",0,{rp_col}{r}*{w_p})+'
                f'IF({rk_col}{r}="",0,{rk_col}{r}*{w_k})+'
                f'IF({pts_col}{r}="",0,{pts_col}{r}*{w_pts})+'
                f'IF({pas_col}{r}="",0,{pas_col}{r}*{w_pas})'
            )
            den_expr = (
                f'IF({rp_col}{r}="",0,{w_p})+'
                f'IF({rk_col}{r}="",0,{w_k})+'
                f'IF({pts_col}{r}="",0,{w_pts})+'
                f'IF({pas_col}{r}="",0,{w_pas})'
            )
            ws.cell(
                row=r,
                column=c_rumus,
                value=f'=IF(AND({rp_col}{r}="",{rk_col}{r}="",{pts_col}{r}="",{pas_col}{r}=""),"",({num_expr})/({den_expr}))'
            )
            ws.cell(row=r, column=c_rumus).number_format = "0.0"

            ws.cell(
                row=r,
                column=c_rdm,
                value=(
                    f'=IF({man_col}{r}<>"",ROUND({man_col}{r},0),'
                    f'IF({rumus_col}{r}="","",IF(\'01_IDENTITAS_SETTING\'!$F$10="Ya",'
                    f'MAX(ROUND({rumus_col}{r},0),\'01_IDENTITAS_SETTING\'!$F$11),ROUND({rumus_col}{r},0))))'
                )
            )
            ws.cell(row=r, column=c_rdm).number_format = "0"

            for c_i in range(1, c_id + 1):
                cell = ws.cell(row=r, column=c_i)
                cell.border = st["border"]
                cell.font = st["normal"]
                if c_i in (1, 3, c_nis, c_nisn) or (c_p_start <= c_i <= c_rdm):
                    cell.alignment = st["center"]
                else:
                    cell.alignment = st["left"]
                if idx % 2 == 1:
                    cell.fill = st["fill_zebra"]
            ws.cell(row=r, column=c_rata_p).fill = st["fill_soft_green"]
            ws.cell(row=r, column=c_rata_p).font = st["bold"]
            ws.cell(row=r, column=c_rata_k).fill = st["fill_soft_green"]
            ws.cell(row=r, column=c_rata_k).font = st["bold"]
            ws.cell(row=r, column=c_rdm).fill = st["fill_soft_blue"]
            ws.cell(row=r, column=c_rdm).font = st["rdm_val"]

        # Row 48: Rata-rata kelas
        r_avg = 48
        ws.cell(row=r_avg, column=2, value="Rata-rata Kelas").font = st["bold"]
        ws.cell(row=r_avg, column=2).fill = st["fill_soft_gold"]
        for c_i in range(1, c_rdm + 1):
            cell = ws.cell(row=r_avg, column=c_i)
            cell.border = st["border"]
            cell.fill = st["fill_soft_gold"]
            if c_i >= c_p_start:
                col_l = get_column_letter(c_i)
                cell.value = f'=IF(COUNT({col_l}8:{col_l}47)=0,"",AVERAGE({col_l}8:{col_l}47))'
                cell.number_format = "0.0"
                cell.font = st["bold"]
                cell.alignment = st["center"]

        # Bottom Keterangan block (mirroring template DAFTAR NILAI rows 50..61)
        ws.cell(row=50, column=1, value="NILAI PENGETAHUAN").font = st["bold"]
        ws.cell(row=50, column=13, value="NILAI KETERAMPILAN").font = st["bold"]
        for idx, desc in enumerate(p_headers):
            rr = 51 + idx
            ws.cell(row=rr, column=1, value=idx + 1).alignment = st["center"]
            ws.cell(row=rr, column=1).border = st["border"]
            ws.cell(row=rr, column=2, value=desc).border = st["border"]
        for idx, desc in enumerate(k_headers):
            rr = 51 + idx
            ws.cell(row=rr, column=13, value=idx + 1).alignment = st["center"]
            ws.cell(row=rr, column=13).border = st["border"]
            ws.cell(row=rr, column=14, value=desc).border = st["border"]

        ws.freeze_panes = "D8"
        ws.column_dimensions["A"].width = 5
        ws.column_dimensions["B"].width = 32
        ws.column_dimensions["C"].width = 5
        for c_i in range(c_p_start, c_rdm + 1):
            ws.column_dimensions[get_column_letter(c_i)].width = 7 if c_i not in (c_rumus, c_manual, c_rdm) else 13
        ws.column_dimensions[get_column_letter(c_rdm)].width = 15
        ws.column_dimensions[get_column_letter(c_nis)].width = 11
        ws.column_dimensions[get_column_letter(c_nisn)].width = 13
        ws.column_dimensions[get_column_letter(c_id)].width = 24

        return {
            "c_rata_p": get_column_letter(c_rata_p),
            "c_rata_k": get_column_letter(c_rata_k),
            "c_pts": get_column_letter(c_pts),
            "c_pas": get_column_letter(c_pas),
            "c_rdm": get_column_letter(c_rdm),
            "c_nis": get_column_letter(c_nis),
            "c_nisn": get_column_letter(c_nisn),
            "c_id": get_column_letter(c_id),
        }

    g_meta = build_grade_sheet("03_NILAI_GANJIL", "ganjil", "Ganjil", 10)
    n_meta = build_grade_sheet("04_NILAI_GENAP", "genap", "Genap", 8)

    # ==========================================================
    # 5. SHEET 05_REKAP_RAPOR
    # ==========================================================
    ws5 = wb.create_sheet("05_REKAP_RAPOR")
    ws5["A1"] = '=\'01_IDENTITAS_SETTING\'!$C$7'
    ws5["A1"].font = st["title"]
    ws5["A2"] = '="REKAPITULASI NILAI RAPOR "&UPPER(\'01_IDENTITAS_SETTING\'!$C$14)&" — KELAS "&\'01_IDENTITAS_SETTING\'!$C$11&" (SEMESTER "&UPPER(\'01_IDENTITAS_SETTING\'!$C$13)&")"'
    ws5["A2"].font = st["subtitle"]
    ws5["A3"] = '="Tahun Pelajaran: "&\'01_IDENTITAS_SETTING\'!$C$9&" | Wali Kelas: "&\'01_IDENTITAS_SETTING\'!$C$18&" | Materi: "&\'02_MATERI_KURIKULUM\'!$D$29'
    ws5["A3"].font = st["normal"]

    r_headers = [
        "No", "NIS", "NISN", "Nama Siswa", "L/P",
        "Rata Pengetahuan", "Rata Keterampilan", "UTS / PTS", "UAS / PAS / PAT",
        "Nilai Rapor (RDM)", "Predikat", "Status KKTP", "Deskripsi Capaian Kompetensi"
    ]
    for c_i, h in enumerate(r_headers, start=1):
        c = ws5.cell(row=5, column=c_i, value=h)
        c.font = st["tbl_head"]
        c.fill = st["fill_blue"] if c_i == 10 else st["fill_emerald"]
        c.alignment = st["center"]
        c.border = st["border"]
    ws5.row_dimensions[5].height = 28

    sem_cond = '\'01_IDENTITAS_SETTING\'!$C$13="Ganjil"'
    kktp_ref = "'01_IDENTITAS_SETTING'!$C$15"

    for idx in range(40):
        r = 6 + idx
        r_src = 8 + idx
        ws5.cell(row=r, column=1, value=f"=IF('03_NILAI_GANJIL'!B{r_src}=\"\",\"\",'03_NILAI_GANJIL'!A{r_src})")
        ws5.cell(row=r, column=2, value=f"=IF({sem_cond},'03_NILAI_GANJIL'!{g_meta['c_nis']}{r_src},'04_NILAI_GENAP'!{n_meta['c_nis']}{r_src})")
        ws5.cell(row=r, column=3, value=f"=IF({sem_cond},'03_NILAI_GANJIL'!{g_meta['c_nisn']}{r_src},'04_NILAI_GENAP'!{n_meta['c_nisn']}{r_src})")
        ws5.cell(row=r, column=4, value=f"=IF({sem_cond},'03_NILAI_GANJIL'!B{r_src},'04_NILAI_GENAP'!B{r_src})")
        ws5.cell(row=r, column=5, value=f"=IF({sem_cond},'03_NILAI_GANJIL'!C{r_src},'04_NILAI_GENAP'!C{r_src})")

        ws5.cell(row=r, column=6, value=f"=IF({sem_cond},'03_NILAI_GANJIL'!{g_meta['c_rata_p']}{r_src},'04_NILAI_GENAP'!{n_meta['c_rata_p']}{r_src})")
        ws5.cell(row=r, column=6).number_format = "0.0"

        ws5.cell(row=r, column=7, value=f"=IF({sem_cond},'03_NILAI_GANJIL'!{g_meta['c_rata_k']}{r_src},'04_NILAI_GENAP'!{n_meta['c_rata_k']}{r_src})")
        ws5.cell(row=r, column=7).number_format = "0.0"

        ws5.cell(row=r, column=8, value=f"=IF({sem_cond},'03_NILAI_GANJIL'!{g_meta['c_pts']}{r_src},'04_NILAI_GENAP'!{n_meta['c_pts']}{r_src})")
        ws5.cell(row=r, column=9, value=f"=IF({sem_cond},'03_NILAI_GANJIL'!{g_meta['c_pas']}{r_src},'04_NILAI_GENAP'!{n_meta['c_pas']}{r_src})")

        # Nilai Rapor (1 Nilai RDM)
        ws5.cell(row=r, column=10, value=f"=IF({sem_cond},'03_NILAI_GANJIL'!{g_meta['c_rdm']}{r_src},'04_NILAI_GENAP'!{n_meta['c_rdm']}{r_src})")
        ws5.cell(row=r, column=10).number_format = "0"

        ws5.cell(row=r, column=11, value=f'=IF(J{r}="","",IF(J{r}>=90,"A",IF(J{r}>=82,"B",IF(J{r}>={kktp_ref},"C","D"))))')
        ws5.cell(row=r, column=12, value=f'=IF(J{r}="","",IF(J{r}>={kktp_ref},"Tuntas","Perlu Bimbingan"))')
        ws5.cell(
            row=r,
            column=13,
            value=(
                f'=IF(J{r}="","",IF(J{r}>=90,"Menunjukkan penguasaan sangat baik pada materi "&\'02_MATERI_KURIKULUM\'!$D$29,'
                f'IF(J{r}>=82,"Menunjukkan penguasaan baik pada materi "&\'02_MATERI_KURIKULUM\'!$D$29,'
                f'IF(J{r}>={kktp_ref},"Cukup menguasai materi "&\'02_MATERI_KURIKULUM\'!$D$29,'
                f'"Memerlukan bimbingan lanjutan pada materi "&\'02_MATERI_KURIKULUM\'!$D$29))))'
            ),
        )

        for c_i in range(1, 14):
            cell = ws5.cell(row=r, column=c_i)
            cell.border = st["border"]
            cell.font = st["normal"]
            cell.alignment = st["left"] if c_i in (4, 13) else st["center"]
            if idx % 2 == 1:
                cell.fill = st["fill_zebra"]
        ws5.cell(row=r, column=10).fill = st["fill_soft_blue"]
        ws5.cell(row=r, column=10).font = st["rdm_val"]

    # Signature block below row 46
    ws5["B48"] = "Mengetahui,"
    ws5["B49"] = "Kepala Madrasah"
    ws5["B53"] = "='01_IDENTITAS_SETTING'!C19"
    ws5["B53"].font = st["bold"]
    ws5["B54"] = '="NIP. "&\'01_IDENTITAS_SETTING\'!C20'

    ws5["K48"] = "='01_IDENTITAS_SETTING'!C21"
    ws5["K49"] = '="Guru Mata Pelajaran "&\'01_IDENTITAS_SETTING\'!C14'
    ws5["K53"] = "='01_IDENTITAS_SETTING'!C16"
    ws5["K53"].font = st["bold"]
    ws5["K54"] = '="NIP. "&\'01_IDENTITAS_SETTING\'!C17'

    r_widths = [5, 10, 13, 30, 5, 14, 14, 11, 12, 16, 10, 16, 52]
    for i, w in enumerate(r_widths, start=1):
        ws5.column_dimensions[get_column_letter(i)].width = w

    # ==========================================================
    # 6. SHEET 06_EXPORT_RDM_SUMATIF
    # ==========================================================
    ws6 = wb.create_sheet("06_EXPORT_RDM_SUMATIF")
    ws6["A1"] = "Template Nilai Sumatif"
    ws6["A1"].font = st["title"]
    ws6["A2"] = "Nama"
    ws6["B2"] = "SUM 1"
    ws6["D2"] = "Kelas/Mapel:"
    ws6["E2"] = '=\'01_IDENTITAS_SETTING\'!C12&"/"&\'01_IDENTITAS_SETTING\'!C14'
    ws6["A3"] = "Materi"
    ws6["B3"] = "='02_MATERI_KURIKULUM'!C29"
    ws6["B3"].font = st["arab"]
    ws6["A5"] = "KKTP"
    ws6["B5"] = "='01_IDENTITAS_SETTING'!C15"

    ws6["G2"] = "CATATAN: Nilai Harian & Nilai ASAS diisi 1 Nilai RDM yang sama"
    ws6["G2"].font = st["subtitle"]

    e_headers = ["No", "ID Siswa", "NIS", "Nisn", "Nama", "Nilai (Template RDM)", "Nilai Harian (RDM)", "Nilai ASAS (RDM)"]
    for c_i, h in enumerate(e_headers, start=1):
        c = ws6.cell(row=6, column=c_i, value=h)
        c.font = st["tbl_head"]
        c.fill = st["fill_blue"] if c_i >= 6 else st["fill_emerald"]
        c.alignment = st["center"]
        c.border = st["border"]

    for idx in range(40):
        r_rekap = 6 + idx
        r_grade = 8 + idx
        r_dst = 7 + idx
        ws6.cell(row=r_dst, column=1, value=f"=IF('05_REKAP_RAPOR'!D{r_rekap}=\"\",\"\",'05_REKAP_RAPOR'!A{r_rekap})")
        ws6.cell(row=r_dst, column=2, value=f"=IF({sem_cond},'03_NILAI_GANJIL'!{g_meta['c_id']}{r_grade},'04_NILAI_GENAP'!{n_meta['c_id']}{r_grade})")
        ws6.cell(row=r_dst, column=3, value=f"='05_REKAP_RAPOR'!B{r_rekap}")
        ws6.cell(row=r_dst, column=4, value=f"='05_REKAP_RAPOR'!C{r_rekap}")
        ws6.cell(row=r_dst, column=5, value=f"='05_REKAP_RAPOR'!D{r_rekap}")
        # Satu Nilai RDM yang sama untuk Template, Harian, dan ASAS
        ws6.cell(row=r_dst, column=6, value=f"='05_REKAP_RAPOR'!J{r_rekap}")
        ws6.cell(row=r_dst, column=7, value=f"='05_REKAP_RAPOR'!J{r_rekap}")
        ws6.cell(row=r_dst, column=8, value=f"='05_REKAP_RAPOR'!J{r_rekap}")

        for c_i in range(1, 9):
            c = ws6.cell(row=r_dst, column=c_i)
            c.border = st["border"]
            c.font = st["rdm_val"] if c_i >= 6 else st["normal"]
            c.alignment = st["left"] if c_i in (2, 5) else st["center"]
            if c_i >= 6:
                c.fill = st["fill_soft_blue"]
                c.number_format = "0"

    e_widths = [5, 42, 11, 13, 32, 20, 18, 18]
    for i, w in enumerate(e_widths, start=1):
        ws6.column_dimensions[get_column_letter(i)].width = w

    # ==========================================================
    # 7. SHEET 07_MASTER_DATA_SISWA (Semua 33 Rombel TP 2026/2027)
    # ==========================================================
    ws7 = wb.create_sheet("07_MASTER_DATA_SISWA")
    ws7["A1"] = "MASTER DATA SISWA MTs (KELAS 7A-7K, 8A-8K, 9A-9K) — TP 2026/2027"
    ws7["A1"].font = st["title"]
    ws7["A2"] = "Pilih Rombel di sheet 01_IDENTITAS_SETTING!C11, maka Nama Siswa, L/P, NIS & NISN pada sheet nilai terisi otomatis."
    ws7["A2"].font = st["normal"]

    m_cols = ["Kunci (Otomatis)", "Kelas", "Tingkat", "No", "NIS", "NISN", "Nama Siswa", "L/P"]
    for c_i, h in enumerate(m_cols, start=1):
        c = ws7.cell(row=4, column=c_i, value=h)
        c.font, c.fill, c.alignment, c.border = st["tbl_head"], st["fill_emerald"], st["center"], st["border"]

    ws7.cell(row=4, column=10, value="Daftar Rombel").font = st["tbl_head"]
    ws7.cell(row=4, column=10).fill = st["fill_blue"]
    ws7.cell(row=4, column=10).alignment = st["center"]
    ws7.cell(row=4, column=10).border = st["border"]

    ws7.cell(row=4, column=11, value="Label RDM").font = st["tbl_head"]
    ws7.cell(row=4, column=11).fill = st["fill_blue"]
    ws7.cell(row=4, column=11).alignment = st["center"]
    ws7.cell(row=4, column=11).border = st["border"]

    all_classes = list(data["classes"].values())
    for c_idx, cls_obj in enumerate(all_classes):
        rr = 5 + c_idx
        ws7.cell(row=rr, column=10, value=cls_obj["name"]).alignment = st["center"]
        ws7.cell(row=rr, column=10).border = st["border"]
        ws7.cell(row=rr, column=11, value=cls_obj["rdmLabel"]).alignment = st["center"]
        ws7.cell(row=rr, column=11).border = st["border"]

    row_m = 5
    for cls_obj in all_classes:
        for idx_s, stu in enumerate(cls_obj["students"], start=1):
            ws7.cell(row=row_m, column=1, value=f'=B{row_m}&"-"&D{row_m}').alignment = st["center"]
            ws7.cell(row=row_m, column=2, value=cls_obj["name"]).alignment = st["center"]
            ws7.cell(row=row_m, column=3, value=int(cls_obj["tingkat"])).alignment = st["center"]
            ws7.cell(row=row_m, column=4, value=idx_s).alignment = st["center"]
            ws7.cell(row=row_m, column=5, value=stu.get("nis", "")).alignment = st["center"]
            ws7.cell(row=row_m, column=6, value=stu.get("nisn", "")).alignment = st["center"]
            ws7.cell(row=row_m, column=7, value=stu["nama"]).alignment = st["left"]
            ws7.cell(row=row_m, column=8, value=stu.get("lp", "L")).alignment = st["center"]
            for c_i in range(1, 9):
                ws7.cell(row=row_m, column=c_i).border = st["border"]
                ws7.cell(row=row_m, column=c_i).font = st["normal"]
            row_m += 1

    m7_widths = [18, 9, 9, 6, 11, 13, 34, 6, 3, 14, 12]
    for i, w in enumerate(m7_widths, start=1):
        ws7.column_dimensions[get_column_letter(i)].width = w

    out_path = Path("Aplikasi_Nilai_Bahasa_Arab_RDM_MTs.xlsx")
    wb.save(out_path)
    print(f"Berhasil membuat {out_path} ({out_path.stat().st_size} bytes)")


if __name__ == "__main__":
    build_workbook()
