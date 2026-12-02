// ---------- Données ----------
const state = {
  rows: [{ nom: 'botte noir', prix: 60000 }]
};

const $ = (id) => document.getElementById(id);

// 60000 -> "60.000 Ar"
const fmt = (n) =>
  (Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' Ar';

// ---------- Formulaire : lignes de produits ----------
function renderFormRows() {
  const box = $('rows');
  box.innerHTML = '';

  state.rows.forEach((row, i) => {
    const div = document.createElement('div');
    div.className = 'row-item';

    const nom = document.createElement('input');
    nom.type = 'text';
    nom.placeholder = 'Produit';
    nom.value = row.nom;
    nom.addEventListener('input', () => { row.nom = nom.value; renderReceipt(); });

    const prix = document.createElement('input');
    prix.type = 'number';
    prix.min = '0';
    prix.placeholder = 'Prix';
    prix.value = row.prix;
    prix.addEventListener('input', () => { row.prix = Number(prix.value) || 0; renderReceipt(); });

    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'del';
    del.textContent = '×';
    del.title = 'Supprimer';
    del.addEventListener('click', () => {
      state.rows.splice(i, 1);
      renderFormRows();
      renderReceipt();
    });

    div.append(nom, prix, del);
    box.appendChild(div);
  });
}

// ---------- Reçu ----------
function renderReceipt() {
  $('r-nom').textContent = $('f-nom').value;
  $('r-lieu').textContent = $('f-lieu').value;
  $('r-contact').textContent = $('f-contact').value;
  $('r-heure').textContent = $('f-heure').value;

  $('r-date').textContent = new Date().toLocaleString('fr-FR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });

  const tbody = $('r-rows');
  tbody.innerHTML = '';
  let total = 0;

  const addLine = (label, amount) => {
    const tr = document.createElement('tr');
    const td1 = document.createElement('td');
    const td2 = document.createElement('td');
    td1.textContent = label;
    td2.textContent = fmt(amount);
    td2.className = 'num';
    tr.append(td1, td2);
    tbody.appendChild(tr);
    total += Number(amount) || 0;
  };

  state.rows.forEach((r) => { if (r.nom || r.prix) addLine(r.nom, r.prix); });

  const frais = Number($('f-frais').value) || 0;
  if (frais > 0) addLine('Frais', frais);

  $('r-total').textContent = fmt(total);

  updatePageSize();
}

// ---------- Papier (58 mm / 80 mm) ----------
let pageStyle = document.createElement('style');
document.head.appendChild(pageStyle);

function paperMm() {
  return Number($('f-paper').value) || 58;
}

// Règle @page avec la hauteur exacte du reçu : l'imprimante coupe juste après
function updatePageSize() {
  const w = paperMm();
  document.documentElement.style.setProperty('--paper', w + 'mm');

  const hPx = $('receipt').getBoundingClientRect().height;
  const hMm = Math.ceil((hPx * 25.4) / 96) + 2;

  pageStyle.textContent = `@page { size: ${w}mm ${hMm}mm; margin: 0; }`;
}

// ---------- Android (Capacitor) ----------
const Cap = window.Capacitor;
const isNative = !!(Cap && Cap.isNativePlatform && Cap.isNativePlatform());

// Logo -> data URL (la fenêtre d'impression Android n'a pas accès aux fichiers de l'app)
async function logoDataUrl() {
  const img = document.querySelector('#receipt .logo');
  const c = document.createElement('canvas');
  c.width = img.naturalWidth; c.height = img.naturalHeight;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(img, 0, 0);
  return c.toDataURL('image/png');
}

async function printNative() {
  const w = paperMm();
  const clone = $('receipt').cloneNode(true);
  clone.querySelector('.logo').src = await logoDataUrl();

  const css = [...document.styleSheets].map((sh) => {
    try { return [...sh.cssRules].map((r) => r.cssText).join('\n'); } catch (e) { return ''; }
  }).join('\n');

  const hMm = Math.ceil(($('receipt').getBoundingClientRect().height * 25.4) / 96) + 4;
  const html = `<!DOCTYPE html><html><head><meta charset="UTF-8">
    <meta name="viewport" content="width=${w}mm">
    <style>${css}
      :root{--paper:${w}mm}
      html,body{margin:0;padding:0;background:#fff}
      #receipt{box-shadow:none;margin:0}
      @page{size:${w}mm ${hMm}mm;margin:0}
    </style></head><body>${clone.outerHTML}</body></html>`;

  await Cap.Plugins.ReceiptPrint.print({ html, widthMm: w, heightMm: hMm });
}

// ---------- Impression ----------
$('printBtn').addEventListener('click', async () => {
  renderReceipt();
  if (isNative) {
    try { await printNative(); }
    catch (e) { alert("Impression impossible : " + (e.message || e)); }
  } else {
    window.print();
  }
});

// ---------- PDF (même largeur que le papier) ----------
$('generatePDF').addEventListener('click', async () => {
  renderReceipt();
  const el = $('receipt');
  const canvas = await html2canvas(el, { scale: 4, backgroundColor: '#ffffff' });

  const { jsPDF } = window.jspdf;
  const wMm = paperMm();
  const hMm = (canvas.height * wMm) / canvas.width;

  const pdf = new jsPDF({ unit: 'mm', format: [wMm, hMm], orientation: 'portrait' });
  pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, wMm, hMm);

  const nom = ($('f-nom').value || 'client').trim().replace(/\s+/g, '_');
  if (isNative) {
    // Sur Android : on enregistre dans le cache puis on ouvre le partage (WhatsApp, Drive, etc.)
    const base64 = pdf.output('datauristring').split(',')[1];
    const { Filesystem, Share } = Cap.Plugins;
    const saved = await Filesystem.writeFile({
      path: `recu_${nom}.pdf`, data: base64, directory: 'CACHE'
    });
    await Share.share({ title: 'Reçu', url: saved.uri });
  } else {
    pdf.save(`recu_${nom}.pdf`);
  }
});

// ---------- Événements ----------
['f-nom', 'f-lieu', 'f-contact', 'f-heure', 'f-frais', 'f-paper'].forEach((id) =>
  $(id).addEventListener('input', renderReceipt)
);

$('addRow').addEventListener('click', () => {
  state.rows.push({ nom: '', prix: 0 });
  renderFormRows();
  renderReceipt();
});

// ---------- Démarrage ----------
renderFormRows();
renderReceipt();
// Recalcule la hauteur une fois les polices et le logo chargés
window.addEventListener('load', renderReceipt);
