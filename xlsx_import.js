(function () {
  async function inflateRaw(bytes) {
    if (typeof DecompressionStream === "undefined") {
      throw new Error("Browser tidak mendukung DecompressionStream untuk membaca .xlsx secara langsung. Gunakan format CSV atau tempel teks.");
    }
    const ds = new DecompressionStream("deflate-raw");
    const writer = ds.writable.getWriter();
    writer.write(bytes);
    writer.close();
    const out = await new Response(ds.readable).arrayBuffer();
    return new Uint8Array(out);
  }

  function readU16(view, off) {
    return view.getUint16(off, true);
  }
  function readU32(view, off) {
    return view.getUint32(off, true);
  }

  async function unzipEntries(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    const view = new DataView(arrayBuffer);
    const dec = new TextDecoder("utf-8");

    // Find End of Central Directory (PK\x05\x06)
    let eocdOffset = -1;
    const minOff = Math.max(0, bytes.length - 65557);
    for (let i = bytes.length - 22; i >= minOff; i--) {
      if (bytes[i] === 0x50 && bytes[i + 1] === 0x4b && bytes[i + 2] === 0x05 && bytes[i + 3] === 0x06) {
        eocdOffset = i;
        break;
      }
    }
    if (eocdOffset < 0) throw new Error("File .xlsx tidak valid (EOCD ZIP tidak ditemukan).");

    const cdCount = readU16(view, eocdOffset + 10);
    let cdOffset = readU32(view, eocdOffset + 16);
    const files = {};

    for (let idx = 0; idx < cdCount; idx++) {
      if (readU32(view, cdOffset) !== 0x02014b50) break;
      const method = readU16(view, cdOffset + 10);
      const compSize = readU32(view, cdOffset + 20);
      const nameLen = readU16(view, cdOffset + 28);
      const extraLen = readU16(view, cdOffset + 30);
      const commentLen = readU16(view, cdOffset + 32);
      const lfhOffset = readU32(view, cdOffset + 42);
      const name = dec.decode(bytes.subarray(cdOffset + 46, cdOffset + 46 + nameLen));

      const lfhNameLen = readU16(view, lfhOffset + 26);
      const lfhExtraLen = readU16(view, lfhOffset + 28);
      const dataStart = lfhOffset + 30 + lfhNameLen + lfhExtraLen;
      const compData = bytes.subarray(dataStart, dataStart + compSize);

      if (method === 0) {
        files[name] = compData;
      } else if (method === 8) {
        files[name] = await inflateRaw(compData);
      }
      cdOffset += 46 + nameLen + extraLen + commentLen;
    }
    return files;
  }

  function colRefToIndex(ref) {
    let col = 0;
    for (let i = 0; i < ref.length; i++) {
      const code = ref.charCodeAt(i);
      if (code >= 65 && code <= 90) {
        col = col * 26 + (code - 64);
      } else if (code >= 97 && code <= 122) {
        col = col * 26 + (code - 96);
      } else {
        break;
      }
    }
    return col - 1;
  }

  function cellRefToRowCol(ref) {
    const m = /^([A-Za-z]+)(\d+)$/.exec(ref || "");
    if (!m) return null;
    return { row: Number(m[2]) - 1, col: colRefToIndex(m[1]) };
  }

  function parseXml(bytes) {
    const text = new TextDecoder("utf-8").decode(bytes);
    return new DOMParser().parseFromString(text, "application/xml");
  }

  function getSharedStrings(files) {
    const raw = files["xl/sharedStrings.xml"];
    if (!raw) return [];
    const doc = parseXml(raw);
    const sis = doc.getElementsByTagName("si");
    const list = [];
    for (let i = 0; i < sis.length; i++) {
      const ts = sis[i].getElementsByTagName("t");
      let val = "";
      for (let j = 0; j < ts.length; j++) {
        val += ts[j].textContent || "";
      }
      list.push(val);
    }
    return list;
  }

  function parseSheetMatrix(bytes, sharedStrings) {
    const doc = parseXml(bytes);
    const rowNodes = doc.getElementsByTagName("row");
    const matrix = [];
    for (let rIdx = 0; rIdx < rowNodes.length; rIdx++) {
      const rNode = rowNodes[rIdx];
      const rNumAttr = rNode.getAttribute("r");
      const fallbackRow = rNumAttr ? Number(rNumAttr) - 1 : rIdx;
      const cells = rNode.getElementsByTagName("c");
      for (let cIdx = 0; cIdx < cells.length; cIdx++) {
        const c = cells[cIdx];
        const coord = cellRefToRowCol(c.getAttribute("r"));
        const row = coord ? coord.row : fallbackRow;
        const col = coord ? coord.col : cIdx;
        const t = c.getAttribute("t") || "";
        let val = "";

        if (t === "inlineStr") {
          const ts = c.getElementsByTagName("t");
          for (let j = 0; j < ts.length; j++) val += ts[j].textContent || "";
        } else {
          const vNode = c.getElementsByTagName("v")[0];
          const rawV = vNode ? vNode.textContent : "";
          if (t === "s") {
            const siIdx = Number(rawV);
            val = Number.isFinite(siIdx) && sharedStrings[siIdx] !== undefined ? sharedStrings[siIdx] : "";
          } else if (t === "str" || t === "e") {
            val = rawV;
          } else if (t === "b") {
            val = rawV === "1" ? "TRUE" : "FALSE";
          } else if (rawV !== "") {
            const num = Number(rawV);
            val = Number.isFinite(num) ? num : rawV;
          }
        }

        while (matrix.length <= row) matrix.push([]);
        while (matrix[row].length <= col) matrix[row].push("");
        matrix[row][col] = val;
      }
    }
    return matrix;
  }

  async function parseXlsx(arrayBuffer) {
    const files = await unzipEntries(arrayBuffer);
    const sharedStrings = getSharedStrings(files);
    const wbBytes = files["xl/workbook.xml"];
    if (!wbBytes) throw new Error("xl/workbook.xml tidak ditemukan dalam file .xlsx.");
    const wbDoc = parseXml(wbBytes);

    const relMap = {};
    if (files["xl/_rels/workbook.xml.rels"]) {
      const relDoc = parseXml(files["xl/_rels/workbook.xml.rels"]);
      const rels = relDoc.getElementsByTagName("Relationship");
      for (let i = 0; i < rels.length; i++) {
        const id = rels[i].getAttribute("Id");
        let target = rels[i].getAttribute("Target") || "";
        target = target.replace(/^\/+/, "");
        if (!target.startsWith("xl/")) target = "xl/" + target;
        relMap[id] = target;
      }
    }

    const sheetNodes = wbDoc.getElementsByTagName("sheet");
    const sheetNames = [];
    const sheets = {};

    for (let i = 0; i < sheetNodes.length; i++) {
      const s = sheetNodes[i];
      const name = s.getAttribute("name") || `Sheet${i + 1}`;
      const rId = s.getAttribute("r:id") || s.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "id");
      const target = relMap[rId] || `xl/worksheets/sheet${i + 1}.xml`;
      if (files[target]) {
        sheetNames.push(name);
        sheets[name] = parseSheetMatrix(files[target], sharedStrings);
      }
    }

    return { sheetNames, sheets };
  }

  window.SimpleXlsxReader = { parseXlsx };
})();
