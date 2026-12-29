'use strict';

const deliversInquiries = /^[a-z0-9]{6,32}$/i.test(agency.formspreeId);
document.getElementById('draft-notice').hidden = deliversInquiries;
document.getElementById('delivery-notice').hidden = !deliversInquiries;

if (agency.email) {
  const link = document.createElement('a');
  link.href = 'mailto:' + agency.email;
  link.textContent = 'email us at ' + agency.email;
  document.getElementById('privacy-contact').replaceChildren(link);
}
