import { BOARD, PLATES, CIVILIZATIONS, CIVILIZATION_LIST } from '../data/mapData.js';
import {
  buildExportablePlateGroup,
  buildExportablePieceMesh,
  downloadBinarySTL,
  generatePrintAndRulesGuide,
} from '../geometry/stlExporter.js';
import {
  importCustomSTLForPiece,
  clearCustomSTLForPiece,
  getCustomSTLInfo,
  getPieceModelStatus,
} from '../geometry/pieceGeometry.js';
import { t, getPlateName, getCivText } from '../i18n.js';

export class PrintWorkshopUI {
  constructor({
    onExplodeChange,
    onToleranceChange,
    onBedChange,
    onExportStyleChange,
    onQualityChange,
    onCivChange,
    onZoomShowcase,
    onPieceModelUpdated,
    onOpenPrintableCards,
  }) {
    this.cb = {
      onExplodeChange,
      onToleranceChange,
      onBedChange,
      onExportStyleChange,
      onQualityChange,
      onCivChange,
      onZoomShowcase,
      onPieceModelUpdated,
      onOpenPrintableCards,
    };

    this.tolerance = BOARD.defaultTolerance;
    this.exportStyle = 'combined';
    this.quality = 'fast';
    this.bedSize = 220;
    this.selectedCivId = 'greeks';
    this.pendingImportSlot = null;

    this.panel = document.getElementById('print-workshop');
    this.sliderExplode = document.getElementById('slider-explode');
    this.explodeVal = document.getElementById('explode-val');
    this.sliderTolerance = document.getElementById('slider-tolerance');
    this.toleranceVal = document.getElementById('tolerance-val');
    this.plateExportList = document.getElementById('plate-export-list');
    this.civTabs = document.getElementById('civ-selector-tabs');
    this.civPieceExports = document.getElementById('civ-piece-exports');
    this.thingiverseLinks = document.getElementById('thingiverse-links');
    this.stlFileInput = document.getElementById('stl-file-input');

    this.bindEvents();
    this.applyTranslations();
  }

  applyTranslations() {
    const str = t();
    document.getElementById('ws-title').textContent = str.workshopTitle;
    document.getElementById('ws-sub').textContent = str.workshopSub;
    document.getElementById('ws-civ-title').textContent = str.civSetTitle;
    document.getElementById('btn-zoom-showcase').textContent = str.btnZoomPieces;
    document.getElementById('btn-export-die').textContent = str.btnExportDie;
    document.getElementById('ws-thing-title').textContent = str.thingiverseTitle;
    document.getElementById('ws-thing-hint').textContent = str.thingiverseHint;
    document.getElementById('ws-plates-title').textContent = str.boardPlatesTitle;
    document.getElementById('ws-explode-lbl').textContent = str.explodeLabel;
    document.getElementById('ws-tol-lbl').textContent = str.toleranceLabel;
    document.getElementById('ws-bed-lbl').textContent = str.bedGuideLabel;
    document.getElementById('bed-btn-off').textContent = str.bedOff;
    document.getElementById('ws-style-lbl').textContent = str.exportStyleLabel;
    document.getElementById('ws-quality-lbl').textContent = str.qualityLabel;
    document.getElementById('qual-btn-fast').textContent = str.qualFast;
    document.getElementById('qual-btn-ultra').textContent = str.qualUltra;
    document.getElementById('style-btn-combined').textContent = str.styleCombined;
    document.getElementById('style-btn-split').textContent = str.styleSplit;
    document.getElementById('ws-guide-title').textContent = str.slicerGuideTitle;
    document.getElementById('ws-guide-l1').innerHTML = str.slicerL1;
    document.getElementById('ws-guide-l2').innerHTML = str.slicerL2;
    document.getElementById('ws-guide-l3').innerHTML = str.slicerL3;
    document.getElementById('btn-ws-open-cards').textContent = str.btnOpenPrintCards;
    document.getElementById('btn-export-guide').textContent = str.btnDownloadGuide;

    this.renderCivTabs();
    this.renderCivStudio();
    this.renderPlateExportButtons();
  }

  bindEvents() {
    this.sliderExplode.addEventListener('input', () => {
      const pct = Number(this.sliderExplode.value);
      this.explodeVal.textContent = `${pct}%`;
      this.cb.onExplodeChange(pct / 100);
    });

    this.sliderTolerance.addEventListener('input', () => {
      this.tolerance = Number(this.sliderTolerance.value) / 100;
      this.toleranceVal.textContent = `${this.tolerance.toFixed(2)} mm`;
      this.cb.onToleranceChange(this.tolerance, this.exportStyle === 'split');
    });

    document.getElementById('btn-zoom-showcase').addEventListener('click', () => {
      this.cb.onZoomShowcase();
    });

    document.getElementById('btn-ws-open-cards').addEventListener('click', () => {
      this.cb.onOpenPrintableCards();
    });

    document.getElementById('btn-export-die').addEventListener('click', () => {
      const mesh = buildExportablePieceMesh('dice');
      downloadBinarySTL(mesh, 'empires-20mm-die.stl');
    });

    this.stlFileInput.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file || !this.pendingImportSlot) return;
      try {
        const buf = await file.arrayBuffer();
        importCustomSTLForPiece(
          this.pendingImportSlot.civId,
          this.pendingImportSlot.pieceType,
          buf,
          file.name,
          true
        );
        this.renderCivStudio();
        this.cb.onPieceModelUpdated(this.selectedCivId);
      } catch (err) {
        alert(`Could not read STL file: ${err.message}`);
      } finally {
        this.stlFileInput.value = '';
        this.pendingImportSlot = null;
      }
    });

    document.querySelectorAll('.bed-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.bed-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.bedSize = Number(btn.dataset.bed);
        this.cb.onBedChange(this.bedSize);
      });
    });

    document.querySelectorAll('.qual-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.qual-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.quality = btn.dataset.quality;
        this.cb.onQualityChange(this.quality, this.exportStyle === 'split', this.tolerance);
      });
    });

    document.querySelectorAll('.style-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.style-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.exportStyle = btn.dataset.style;
        this.renderPlateExportButtons();
        this.cb.onExportStyleChange(this.exportStyle === 'split', this.tolerance);
      });
    });

    document.getElementById('btn-export-guide').addEventListener('click', () => {
      const text = generatePrintAndRulesGuide(this.tolerance);
      const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'empires-of-antiquity-print-guide.txt';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  }

  renderCivTabs() {
    this.civTabs.innerHTML = '';
    for (const civ of CIVILIZATION_LIST) {
      const ct = getCivText(civ.id);
      const btn = document.createElement('button');
      btn.className = `civ-tab ${civ.id === this.selectedCivId ? 'active' : ''}`;
      btn.innerHTML = `${civ.icon}<br/>${ct.short}`;
      btn.addEventListener('click', () => {
        this.selectedCivId = civ.id;
        this.renderCivTabs();
        this.renderCivStudio();
        this.cb.onCivChange(civ.id);
      });
      this.civTabs.appendChild(btn);
    }
  }

  renderCivStudio() {
    const str = t();
    const civ = CIVILIZATIONS[this.selectedCivId];
    const ct = getCivText(civ.id);
    this.civPieceExports.innerHTML = '';

    for (const pieceType of ['pawn', 'ship', 'castle']) {
      const meta = civ.pieces[pieceType];
      const custom = getCustomSTLInfo(civ.id, pieceType);
      const status = getPieceModelStatus(civ.id, pieceType);

      const row = document.createElement('div');
      row.className = 'civ-piece-row';
      row.innerHTML = `
        <div class="civ-piece-info">
          <div class="civ-piece-name">${meta.icon} ${ct[pieceType]} (${str.armyTag(meta.value)})</div>
          <div class="civ-piece-sub ${status.mode !== 'procedural' ? 'custom-loaded' : ''}">
            ✓ ${status.label}
          </div>
        </div>
        <button class="mini-action-btn" data-act="import">${str.btnImportStl}</button>
        ${custom ? '<button class="mini-action-btn" data-act="reset">↺</button>' : ''}
        <button class="mini-action-btn" data-act="export">⬇ .stl</button>
      `;

      row.querySelector('[data-act="import"]').addEventListener('click', () => {
        this.pendingImportSlot = { civId: civ.id, pieceType };
        this.stlFileInput.click();
      });

      const resetBtn = row.querySelector('[data-act="reset"]');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          clearCustomSTLForPiece(civ.id, pieceType);
          this.renderCivStudio();
          this.cb.onPieceModelUpdated(this.selectedCivId);
        });
      }

      row.querySelector('[data-act="export"]').addEventListener('click', () => {
        const mesh = buildExportablePieceMesh(pieceType, civ.id);
        downloadBinarySTL(mesh, `empires-${civ.id}-${pieceType}.stl`);
      });

      this.civPieceExports.appendChild(row);
    }

    this.thingiverseLinks.innerHTML = civ.thingiverseLinks
      .map(
        (link) =>
          `<a class="thing-link" href="${link.url}" target="_blank" rel="noopener noreferrer">
            <span>${link.label}</span>
            <span>↗</span>
          </a>`
      )
      .join('');
  }

  renderPlateExportButtons() {
    this.plateExportList.innerHTML = '';

    for (const plate of PLATES) {
      const pName = getPlateName(plate.id);
      if (this.exportStyle === 'combined') {
        const btn = document.createElement('button');
        btn.className = 'export-btn';
        btn.innerHTML = `<span class="export-swatch" style="background:${plate.color}"></span>${pName} (.stl)`;
        btn.addEventListener('click', () => {
          const grp = buildExportablePlateGroup(plate.id, 'combined', this.tolerance);
          downloadBinarySTL(grp, `empires-plate-${plate.id}-combined.stl`);
        });
        this.plateExportList.appendChild(btn);
      } else {
        const btnOcean = document.createElement('button');
        btnOcean.className = 'export-btn';
        btnOcean.innerHTML = `<span class="export-swatch" style="background:#165584"></span>${plate.id.toUpperCase()} Ocean`;
        btnOcean.addEventListener('click', () => {
          const grp = buildExportablePlateGroup(plate.id, 'ocean', this.tolerance);
          downloadBinarySTL(grp, `empires-plate-${plate.id}-ocean.stl`);
        });

        const btnLand = document.createElement('button');
        btnLand.className = 'export-btn';
        btnLand.innerHTML = `<span class="export-swatch" style="background:${plate.color}"></span>${pName}`;
        btnLand.addEventListener('click', () => {
          const grp = buildExportablePlateGroup(plate.id, 'continent', this.tolerance);
          downloadBinarySTL(grp, `empires-plate-${plate.id}-continent.stl`);
        });

        this.plateExportList.appendChild(btnOcean);
        this.plateExportList.appendChild(btnLand);
      }
    }
  }

  setVisible(visible) {
    this.panel.classList.toggle('hidden', !visible);
  }
}
