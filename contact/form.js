const form = document.querySelector('.enquiry-form');
const button = form.querySelector('button');
const status = document.getElementById('enquiry-status');
const sendLabel = button.textContent;
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (button.disabled) return;
  button.disabled = true;
  button.textContent = 'Sending…';
  status.textContent = '';
  try {
    const response = await fetch(form.action, {
      method: 'POST', headers: {Accept: 'application/json'},
      body: new URLSearchParams(new FormData(form))
    });
    const result = await response.json();
    if (response.ok && result.received) form.reset();
    status.textContent = result.message;
  } catch {
    status.textContent = 'We couldn’t confirm receipt. Your message is still here. Please try again.';
  } finally {
    button.textContent = sendLabel;
    button.disabled = false;
  }
});
