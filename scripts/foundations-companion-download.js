// This also runs inside the downloadable, self-contained companion.
(() => {
  const form = document.getElementById('bookmark-download');
  const button = form.querySelector('button');
  const file = form.querySelector('input');
  const message = form.querySelector('output');
  const settings = JSON.parse(document.getElementById('bookmark-data').textContent);
  const sha256 = async bytes => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)),
    value => value.toString(16).padStart(2, '0')).join('');

  form.addEventListener('submit', async event => {
    event.preventDefault();
    button.disabled = true;
    try {
      let input;
      if (file.files.length) {
        input = await file.files[0].arrayBuffer();
      } else {
        message.textContent = 'Downloading the published PDF…';
        const response = await fetch(settings.source);
        if (!response.ok) throw new Error('Download unavailable. Select your saved version 3 PDF.');
        input = await response.arrayBuffer();
      }
      message.textContent = 'Checking the PDF and adding bookmarks…';
      if (await sha256(input) !== settings.original) throw new Error('Choose the original English version 3 PDF. Its checksum must match the edition.');
      const update = Uint8Array.from(atob(settings.update), c => c.charCodeAt(0));
      const result = new Blob([input, update], {type:'application/pdf'});
      if (await sha256(await result.arrayBuffer()) !== settings.result) throw new Error('The bookmarked copy could not be verified.');
      const download = document.createElement('a');
      const objectURL = URL.createObjectURL(result);
      download.href = objectURL;
      download.download = 'Foundations-v3-bookmarked.pdf';
      document.body.append(download);
      download.click();
      download.remove();
      setTimeout(() => URL.revokeObjectURL(objectURL), 60000);
      message.textContent = 'The verified bookmarked PDF is ready to save.';
    } catch (error) {
      message.textContent = error instanceof TypeError ? 'Select your saved version 3 PDF and try again.' : error.message;
    } finally {
      button.disabled = false;
    }
  });
})();
