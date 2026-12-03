// Only published campaign labels can enter events or the WhatsApp reference.
const query = new URLSearchParams(window.location.search);
const pilotSources = { 'google/cpc': 'Google Search', 'facebook/paid_social': 'Facebook', 'instagram/paid_social': 'Instagram' };
const campaign = query.get('utm_campaign') === 'bridge90-pilot'
  ? pilotSources[query.get('utm_source') + '/' + query.get('utm_medium')]
  : null;
const campaignReference = campaign ? 'Bridge90 pilot / ' + campaign : '';

function recordAction(event, placement) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, placement, campaign_reference: campaignReference || 'unattributed' });
}

if (campaignReference) {
  for (const link of document.querySelectorAll('a[href="https://wa.me/917448424131"]')) {
    link.href += '?text=' + encodeURIComponent('Hello Biju, I have a question about The Bridge 90.\nReference: ' + campaignReference);
  }
}

recordAction('bridge_landing_view', 'homepage');
document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href]');
  if (!link) return;
  const href = link.getAttribute('href');
  const placement = link.closest('.quick-contact') ? 'floating' : link.closest('#questions') ? 'faq' : 'office';
  if (link.origin === 'https://wa.me') {
    recordAction('bridge_chat_click', placement);
  } else if (href.startsWith('tel:')) {
    recordAction('bridge_call_click', placement);
  } else if (href.startsWith('mailto:')) {
    recordAction('bridge_email_click', placement);
  }
});

const application = document.querySelector('#application');
if (application) {
  application.addEventListener('input', () => recordAction('bridge_application_start', 'form'), { once: true });
  application.addEventListener('submit', (event) => {
    event.preventDefault();
    const fields = new FormData(application);
    const labels = {
      Name: 'Name',
      Business: 'Business name',
      Role: 'Role',
      Mobile: 'Mobile number',
      Email: 'Business email',
      Goal: 'My goal for the next 90 days'
    };
    const answers = [];
    for (const [key, value] of fields) {
      const answer = value.trim();
      const input = application.elements.namedItem(key);
      if (input.required && !answer) {
        input.value = '';
        input.reportValidity();
        return;
      }
      if (answer) answers.push(labels[key] + ': ' + answer);
    }
    if (campaignReference) answers.push('Reference: ' + campaignReference);
    recordAction('bridge_whatsapp_handoff', 'form');
    const message = 'Hello Biju, I would like to apply for The Bridge 90.' + '\n\n' + answers.join('\n');
    window.location.assign(application.action + '?text=' + encodeURIComponent(message));
  });
  application.querySelector('button[type="submit"]').disabled = false;
}

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('entered');
        observer.unobserve(entry.target);
      }
    }
  });
  document.querySelectorAll('.reveal').forEach(section => observer.observe(section));
}
