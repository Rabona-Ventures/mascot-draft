// Sketch for the real Wix site (Velo). Not used by the local prototype.
// File in Wix: backend/vizcachaLeads.web.js
//
// Setup in Wix:
// 1. CMS > create collection "VizcachaLeads" with fields:
//    firstName, lastName, phone, email, callTime, type, path, result, answers, page (all Text).
//    Permissions: visitors can't read or add; only this backend code writes (suppressAuth).
// 2. Automations > CMS trigger "Item added" on VizcachaLeads > send an email to the sales team
//    (and/or Google Sheets / Zapier if the team wants a spreadsheet).
//
// The Vizcacha widget (page code) calls: saveVizcachaLead({...}) instead of App.leads.save().

import { Permissions, webMethod } from 'wix-web-module';
import wixData from 'wix-data';
import { contacts } from 'wix-crm-backend';

const clean = (v, max = 200) => String(v ?? '').trim().slice(0, max);

export const saveVizcachaLead = webMethod(Permissions.Anyone, async (lead) => {
  const item = {
    firstName: clean(lead.firstName, 60),
    lastName: clean(lead.lastName, 60),
    phone: clean(lead.phone, 30),
    email: clean(lead.email, 120),
    callTime: clean(lead.callTime, 60),
    type: clean(lead.type, 30),        // "Service request" | "15-min call"
    path: clean(lead.path, 30),        // "Has solar" | "Thinking about solar" | "Direct"
    result: clean(lead.result, 40),    // e.g. "Needs a look (1/5)"
    answers: clean(lead.answers, 1000),
    page: clean(lead.page, 200)
  };

  // Same checks as the bubble, repeated on the server.
  if (!item.firstName || !item.lastName) throw new Error('Name is required.');
  if (item.phone.replace(/\D/g, '').length < 10) throw new Error('Phone is required.');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(item.email)) throw new Error('Email is not valid.');

  // 1. Save the lead with the Vizcacha's answers (the team's table).
  const saved = await wixData.insert('VizcachaLeads', item, { suppressAuth: true });

  // 2. Also add the person to Wix Contacts, so sales sees them in the CRM with their phone.
  try {
    await contacts.appendOrCreateContact({
      name: { first: item.firstName, last: item.lastName },
      emails: [{ email: item.email }],
      phones: [{ phone: item.phone, countryCode: 'US', primary: true }]
    });
  } catch (err) {
    console.error('Contact not created', err); // the lead is already saved, so don't fail
  }

  return { ok: true, id: saved._id };
});
