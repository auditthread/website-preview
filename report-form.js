const reportForm = document.querySelector('.report-form');
const submitButton = reportForm.querySelector('[type=submit]');
const feedback = document.getElementById('report-feedback');

reportForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (submitButton.disabled) return;
  submitButton.disabled = true;
  feedback.textContent = 'Opening your guide…';
  try {
    const response = await fetch(reportForm.action, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: new URLSearchParams(new FormData(reportForm)),
    });
    if (response.status === 400) {
      feedback.textContent = 'Enter a valid work email address, then try again.';
      reportForm.elements.email.focus();
      return;
    }
    if (response.status === 503) {
      feedback.textContent = 'We couldn’t save your email. Please try again in a moment.';
      return;
    }
    if (!response.ok) throw new Error('Guide unavailable');
    const { guideUrl } = await response.json();
    if (!guideUrl) throw new Error('Missing guide link');
    const link = document.createElement('a');
    link.href = guideUrl;
    link.textContent = 'Open the guide in Google Drive';
    feedback.replaceChildren('Your guide is ready. ', link);
    window.location.assign(guideUrl);
  } catch {
    feedback.textContent = 'We couldn’t open the guide. Please try again.';
  } finally {
    submitButton.disabled = false;
  }
});
