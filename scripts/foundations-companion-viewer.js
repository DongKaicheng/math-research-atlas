// The immutable GitHub download uses an attachment MIME type. Give the browser
// a verified application/pdf resource before asking its PDF reader for a page.
(async () => {
  const viewer = document.getElementById('pdf-reader');
  const status = document.getElementById('pdf-status');
  const open = document.getElementById('open-page');
  const max = Number(viewer.dataset.pages);
  const pageNumber = () => {
    const value = Number(new URLSearchParams(location.hash.slice(1)).get('page'));
    return Number.isInteger(value) && value >= 1 && value <= max ? value : 1;
  };
  try {
    const response = await fetch(viewer.dataset.source);
    if (!response.ok) throw new Error('Download unavailable');
    const bytes = await response.arrayBuffer();
    const sha = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)),
      byte => byte.toString(16).padStart(2,'0')).join('');
    if (sha !== viewer.dataset.sha256) throw new Error('Checksum mismatch');
    const file = URL.createObjectURL(new Blob([bytes], {type:'application/pdf'}));
    function showPage() {
      const page = pageNumber();
      const destination = file+'#page='+page;
      open.href = destination;
      open.hidden = false;
      open.textContent = 'Open PDF at page '+page;
      viewer.src = destination;
      viewer.hidden = false;
      status.textContent = 'Version 3 · PDF page '+page+' of '+max.toLocaleString('en-US');
    }
    showPage();
    window.addEventListener('hashchange', showPage);
  } catch {
    status.textContent = 'The PDF could not be opened here. Download the original and go to page '+pageNumber()+'.';
  }
})();
