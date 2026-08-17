const leafletModal = document.querySelector('.leaflet-modal');
const leafletTitle = document.querySelector('#leaflet-modal-title');
const leafletViewer = leafletModal?.querySelector('iframe');
const leafletExternalLink = leafletModal?.querySelector('.leaflet-modal__external');
const leafletCloseButton = leafletModal?.querySelector('.leaflet-modal__close');
let activeHotspot = null;

function openLeaflet(hotspot) {
  const pdfUrl = hotspot.dataset.pdf;
  const productName = hotspot.dataset.label;

  activeHotspot = hotspot;
  leafletTitle.textContent = productName;
  leafletViewer.title = `Bula de ${productName}`;
  leafletViewer.src = `${pdfUrl}#view=FitH`;
  leafletExternalLink.href = pdfUrl;
  document.body.classList.add('has-open-leaflet');
  leafletModal.showModal();
  leafletCloseButton.focus();
}

function resetLeaflet() {
  document.body.classList.remove('has-open-leaflet');
  leafletViewer.removeAttribute('src');
  activeHotspot?.focus();
  activeHotspot = null;
}

function closeLeaflet() {
  if (!leafletModal.open) {
    return;
  }
  leafletModal.close();
  resetLeaflet();
}

document.querySelectorAll('.minibula-hotspot[data-pdf]').forEach((hotspot) => {
  hotspot.addEventListener('click', () => openLeaflet(hotspot));
});

leafletCloseButton?.addEventListener('click', closeLeaflet);

leafletViewer?.addEventListener('load', () => {
  if (leafletModal.open) {
    leafletCloseButton.focus();
  }
});

leafletModal?.addEventListener('click', (event) => {
  if (event.target === leafletModal) {
    closeLeaflet();
  }
});

leafletModal?.addEventListener('cancel', (event) => {
  event.preventDefault();
  closeLeaflet();
});

leafletModal?.addEventListener('close', () => {
  if (activeHotspot) {
    resetLeaflet();
  }
});
