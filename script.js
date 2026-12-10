const menuToggle = document.querySelector('.menu-toggle');
const mainNav = document.querySelector('.main-nav');
menuToggle.addEventListener('click', () => {
  const open = menuToggle.getAttribute('aria-expanded') !== 'true';
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  mainNav.classList.toggle('open', open);
});
mainNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open navigation');
  mainNav.classList.remove('open');
}));

const promptField = document.querySelector('#project-prompt');
const promptButtons = [...document.querySelectorAll('[data-prompt]')];
promptButtons.forEach((button) => button.addEventListener('click', () => {
  promptField.value = button.dataset.prompt;
  promptButtons.forEach((item) => item.classList.toggle('is-selected', item === button));
  promptField.focus();
}));

const capabilityTabs = [...document.querySelectorAll('[data-capability]')];
const sidebarSteps = [...document.querySelectorAll('[data-step]')];
const demoCopy = {
  connected: { kicker: 'A CONNECTED CUSTOMER JOURNEY', title: 'From first visit to a useful follow-up.', nodes: ['Service page + enquiry form', 'Details checked, reply drafted', 'Approve and follow up'], request: 'Help new enquiries get a useful reply before they go cold.' },
  website: { kicker: 'A WEBSITE THAT MAKES THE NEXT STEP CLEAR', title: 'Give the right customers a reason to reach out.', nodes: ['Clear service page + proof', 'Simple enquiry path', 'A confident first conversation'], request: 'Give customers a clearer website and an easier way to book a call.' },
  agent: { kicker: 'A PRACTICAL AI WORKFLOW', title: 'Let routine steps move, with your team in control.', nodes: ['New request arrives', 'Details organized, draft prepared', 'Review and choose what happens next'], request: 'Collect project details once and prepare a clean handoff for my team.' }
};
function showCapability(key) {
  const data = demoCopy[key] || demoCopy.connected;
  document.querySelector('#demo-kicker').textContent = data.kicker;
  document.querySelector('#demo-title').textContent = data.title;
  document.querySelector('#demo-request').textContent = data.request;
  ['#node-one', '#node-two', '#node-three'].forEach((selector, index) => {
    const node = document.querySelector(selector);
    node.textContent = data.nodes[index];
    node.animate([{ opacity: .25, transform: 'translateY(3px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' });
  });
  document.querySelector('#flow-canvas').hidden = key !== 'connected';
  document.querySelector('#website-live-preview').hidden = key !== 'website';
  document.querySelector('#automation-canvas').hidden = key !== 'agent';
  capabilityTabs.forEach((tab) => tab.setAttribute('aria-selected', String(tab.dataset.capability === key)));
  sidebarSteps.forEach((step) => step.classList.toggle('selected', step.dataset.step === (key === 'connected' ? 'website' : key)));
  document.querySelector('#panel-connected').setAttribute('aria-labelledby', `tab-${key}`);
}
capabilityTabs.forEach((tab) => tab.addEventListener('click', () => showCapability(tab.dataset.capability)));
sidebarSteps.forEach((step) => step.addEventListener('click', () => showCapability(step.dataset.step === 'handoff' ? 'agent' : step.dataset.step)));

const sampleSiteViews = {
  home: ['THOUGHTFUL SPACES, MADE PERSONAL', 'A quieter kind<br>of statement.', 'Considered interiors for living, working and everything in between.'],
  studio: ['A COLLABORATIVE, DETAIL-LED STUDIO', 'Good design<br>feels like you.', 'A close-knit team shaping spaces around the people who bring them to life.'],
  projects: ['A COLLECTION OF CONSIDERED SPACES', 'Room to live<br>your own way.', 'Explore warm, characterful places made to feel good for years to come.'],
};
document.querySelectorAll('[data-site-view]').forEach((control) => control.addEventListener('click', () => {
  const view = sampleSiteViews[control.dataset.siteView];
  if (!view) return;
  document.querySelectorAll('.sample-site-nav [data-site-view]').forEach((item) => item.classList.toggle('is-active', item.dataset.siteView === control.dataset.siteView));
  const title = document.querySelector('#sample-site-title');
  title.innerHTML = view[1];
  document.querySelector('#sample-site-kicker').textContent = view[0];
  document.querySelector('#sample-site-description').textContent = view[2];
  title.animate([{ opacity: .25, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'ease-out' });
}));

const runWorkflowButton = document.querySelector('#run-workflow');
runWorkflowButton.addEventListener('click', () => {
  const canvas = document.querySelector('#automation-canvas');
  const result = document.querySelector('#automation-result-text');
  canvas.classList.remove('is-running');
  void canvas.offsetWidth;
  canvas.classList.add('is-running');
  runWorkflowButton.disabled = true;
  result.textContent = 'Running example...';
  window.setTimeout(() => {
    result.textContent = 'Example complete ? awaiting human approval';
    runWorkflowButton.disabled = false;
    canvas.classList.remove('is-running');
  }, 1700);
});

const briefDialog = document.querySelector('#brief-dialog');
const briefForm = document.querySelector('#brief-form');
const briefPrompt = document.querySelector('#brief-message');
const briefService = document.querySelector('#brief-service');
document.querySelector('#explore-brief').addEventListener('click', () => {
  const brief = promptField.value.trim();
  if (!brief) {
    promptField.focus();
    promptField.setCustomValidity('Choose an example or add a short project brief.');
    promptField.reportValidity();
    promptField.addEventListener('input', () => promptField.setCustomValidity(''), { once: true });
    return;
  }
  const lower = brief.toLowerCase();
  const mode = /website|site|book a call|page|customer/.test(lower) ? 'website' : /admin|collect|handoff|repeat|workflow|follow/.test(lower) ? 'agent' : 'connected';
  const serviceValue = mode === 'website' ? 'Website' : mode === 'agent' ? 'AI workflow' : 'Connected website and AI workflow';
  briefPrompt.value = brief;
  briefService.value = serviceValue;
  showCapability(mode);
  document.querySelector('#demo-request').textContent = brief;
  if (!briefDialog.open) briefDialog.showModal();
  window.setTimeout(() => document.querySelector('#brief-business').focus(), 80);
});
briefDialog.addEventListener('click', (event) => {
  if (event.target === briefDialog) briefDialog.close();
});

let latestSubmissionId = 0;
async function sendLeadToConnectify(form, status, button, successMessage) {
  const original = button.innerHTML;
  const submissionId = ++latestSubmissionId;
  let timedOut = false;
  button.disabled = true;
  button.classList.add('is-sending');
  button.textContent = 'Sending...';
  status.textContent = '';
  const restoreTimer = window.setTimeout(() => {
    if (submissionId !== latestSubmissionId) return;
    timedOut = true;
    button.disabled = false;
    button.classList.remove('is-sending');
    button.innerHTML = original;
    status.textContent = 'The email service is taking longer than expected. If you received the enquiry, you can submit another one; otherwise, wait a moment and retry.';
  }, 6000);
  try {
    const payload = Object.fromEntries(new FormData(form).entries());
    payload._subject = payload._subject || `Connectify website enquiry - ${payload.service || 'New project'}`;
    payload._url = window.location.href;
    const response = await fetch('https://formsubmit.co/ajax/connectify.ai.co@gmail.com', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload),
    });
    const raw = await response.text();
    let result = {};
    try { result = JSON.parse(raw); } catch { result.message = raw; }
    const accepted = result.success === true || result.success === 'true';
    const serviceMessage = String(result.message || '');
    if (!response.ok || !accepted) {
      if (submissionId !== latestSubmissionId) return;
      if (/activat|confirm/i.test(serviceMessage)) {
        status.textContent = 'Email delivery needs one-time activation. Check connectify.ai.co@gmail.com for the FormSubmit activation email, confirm it, then try again. FormSubmit queues submissions until activation.';
      } else {
        status.textContent = serviceMessage || `Email service returned status ${response.status}. Please retry or use the direct email below.`;
      }
      status.insertAdjacentHTML('beforeend', ' <a href="mailto:connectify.ai.co@gmail.com">Email Connectify directly</a>.');
      button.disabled = false;
      button.classList.remove('is-sending');
      button.innerHTML = original;
      return;
    }
    if (submissionId !== latestSubmissionId) return;
    status.textContent = successMessage;
    button.disabled = false;
    button.classList.remove('is-sending');
    button.innerHTML = original;
  } catch (error) {
    if (submissionId !== latestSubmissionId) return;
    if (!timedOut) {
      status.textContent = error instanceof TypeError
        ? 'The browser could not reach the email delivery service. Check your connection and retry, or email Connectify directly.'
        : (error.message || 'We could not send this enquiry right now.');
      status.insertAdjacentHTML('beforeend', ' <a href="mailto:connectify.ai.co@gmail.com">connectify.ai.co@gmail.com</a> or call +91 62813 86630.');
    }
    button.disabled = false;
    button.classList.remove('is-sending');
    button.innerHTML = original;
  } finally {
    window.clearTimeout(restoreTimer);
  }
}
briefForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!briefForm.reportValidity()) return;
  const button = briefForm.querySelector('[type="submit"]');
  sendLeadToConnectify(briefForm, document.querySelector('#brief-form-status'), button,
    'FormSubmit accepted your enquiry. If this is your first use, confirm its activation email; otherwise check your inbox and spam folder. You can submit again anytime.');
});

const filters = [...document.querySelectorAll('[data-filter]')];
const useCases = [...document.querySelectorAll('.usecase-card[data-category]')];
filters.forEach((filter) => filter.addEventListener('click', () => {
  filters.forEach((item) => {
    const active = item === filter;
    item.classList.toggle('is-active', active);
    item.setAttribute('aria-pressed', String(active));
  });
  useCases.forEach((card) => { card.hidden = filter.dataset.filter !== 'all' && !card.dataset.category.split(' ').includes(filter.dataset.filter); });
}));

document.querySelectorAll('[data-service]').forEach((link) => link.addEventListener('click', () => {
  const requested = link.dataset.service.toLowerCase();
  const select = document.querySelector('#service');
  const option = [...select.options].find((item) => {
    const label = item.textContent.toLowerCase();
    if (requested.includes('connected')) return label.includes('connected');
    if (requested.includes('website')) return label === 'website';
    if (requested.includes('agent') || requested.includes('workflow')) return label.includes('ai agent');
    return label.includes('not sure');
  });
  if (option) select.value = option.value || option.textContent;
}));

document.querySelector('#project-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const button = form.querySelector('[type="submit"]');
  sendLeadToConnectify(form, document.querySelector('#form-status'), button,
    'FormSubmit accepted your enquiry. If this is your first use, confirm its activation email; otherwise check your inbox and spam folder. You can submit again anytime.');
});

document.querySelector('#year').textContent = new Date().getFullYear();
const header = document.querySelector('.site-header');
const updateHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 20);
updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
if (!reducedMotion.matches && 'IntersectionObserver' in window) {
  const targets = document.querySelectorAll('.credibility, .section-intro, .system-demo, .section-heading, .usecase-card, .principles-copy, .principles-visual, .principle-cards, .service-option, .process-intro, .process-steps article, .faq-heading, .faq-list, .contact-copy, .contact-form');
  targets.forEach((target) => target.setAttribute('data-reveal', ''));
  document.querySelectorAll('.usecase-grid,.service-options,.principle-cards,.process-steps').forEach((group) => {
    group.setAttribute('data-stagger', '');
    [...group.children].forEach((child, index) => child.style.setProperty('--i', index));
  });
  document.documentElement.classList.add('reveal-ready');
  const observer = new IntersectionObserver((entries, currentObserver) => entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('visible');
    currentObserver.unobserve(entry.target);
  }), { threshold: .12, rootMargin: '0px 0px -35px 0px' });
  targets.forEach((target) => observer.observe(target));
}

// Package cards open a clear estimate before carrying the selection to the form.
const planDialog = document.querySelector('#plan-dialog');
let chosenPlan = null;
const money = (amount) => `₹${Number(amount).toLocaleString('en-IN')}`;
function openPlanEstimate(card) {
  chosenPlan = { id: card.dataset.plan, title: card.dataset.title, price: Number(card.dataset.price) };
  const total = chosenPlan.price + 99;
  document.querySelector('#dialog-plan-name').textContent = chosenPlan.title;
  document.querySelector('#dialog-line-plan').textContent = chosenPlan.title;
  document.querySelector('#dialog-plan-price').textContent = money(chosenPlan.price);
  document.querySelector('#dialog-total').textContent = money(total);
  if (!planDialog.open) planDialog.showModal();
}
document.querySelectorAll('.pricing-card').forEach((card) => {
  card.addEventListener('click', (event) => {
    if (event.target.closest('a')) event.preventDefault();
    openPlanEstimate(card);
  });
});
planDialog.addEventListener('click', (event) => {
  if (event.target === planDialog) planDialog.close();
});
document.querySelector('#edit-plan').addEventListener('click', () => planDialog.close());
document.querySelector('#confirm-plan').addEventListener('click', () => {
  if (!chosenPlan) return;
  const select = document.querySelector('#service');
  select.value = `plan-${chosenPlan.id}`;
  const details = `Selected package: ${chosenPlan.title} (${money(chosenPlan.price)})\nDomain: ₹99\nHosting: Free\nEstimated total: ${money(chosenPlan.price + 99)}`;
  const message = document.querySelector('#message');
  if (!message.value.includes(`Selected package: ${chosenPlan.title}`)) {
    message.value = message.value.trim() ? `${message.value.trim()}\n\n${details}` : details;
  }
  planDialog.close();
  const contact = document.querySelector('#contact');
  contact.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
  window.setTimeout(() => message.focus({ preventScroll: true }), reducedMotion.matches ? 0 : 550);
});
const policyDetails = document.querySelector('#business-policies details');
document.querySelectorAll('a[href="#business-policies"]').forEach((link) => link.addEventListener('click', () => {
  policyDetails.open = true;
}));
