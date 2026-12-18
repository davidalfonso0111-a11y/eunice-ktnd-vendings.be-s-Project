/**
 * KTND Vendings: e-mailtemplates in huisstijl.
 * Bestanden die met een underscore beginnen in /api zijn geen endpoint; ze worden enkel geïmporteerd.
 * Tabel-opmaak met inline stijlen, zodat de mail ook in Outlook, Gmail en Apple Mail goed staat.
 */
'use strict';

const SITE = 'https://www.ktnd-vendings.be';
const C = {
  bg: '#050505', card: '#0c0909', box: '#140e0e', line: '#3a2626',
  rose: '#B76E79', peach: '#E8A58C', cream: '#F6D2BE',
  text: '#F5EDE8', soft: '#cbbfb9', grey: '#9A8F8A', ink: '#1a0d0d',
};
const SERIF = "Georgia,'Times New Roman',serif";
const SANS = "Arial,Helvetica,sans-serif";

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const first = (n) => String(n || '').trim().split(/\s+/)[0] || '';
const telRaw = (t) => String(t || '').replace(/[^+\d]/g, '');

const GRAD = `background:${C.peach};background-image:linear-gradient(90deg,${C.rose},${C.peach} 55%,${C.cream})`;

/** Knop (werkt als gewone cel met achtergrondkleur, dus ook in Outlook) */
const button = (href, label) => `
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
  <td bgcolor="${C.peach}" style="${GRAD};border-radius:999px;padding:0">
    <a href="${esc(href)}" style="display:inline-block;padding:13px 28px;font:bold 12px ${SANS};letter-spacing:2px;text-transform:uppercase;color:${C.ink};text-decoration:none">${esc(label)}</a>
  </td>
</tr></table>`;

const h1 = (t) => `<h1 style="margin:0 0 14px;font:normal 30px/1.2 ${SERIF};color:${C.cream}">${t}</h1>`;
const h2 = (t) => `<h2 style="margin:0 0 12px;font:normal 20px/1.3 ${SERIF};color:${C.cream}">${t}</h2>`;
const p = (t, extra = '') => `<p style="margin:0 0 16px;font:15px/1.75 ${SANS};color:${C.soft};${extra}">${t}</p>`;
const divider = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td height="1" style="height:1px;line-height:1px;font-size:1px;background:${C.line}" bgcolor="${C.line}">&nbsp;</td></tr></table>`;
const gap = (n) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td height="${n}" style="height:${n}px;line-height:${n}px;font-size:${n}px">&nbsp;</td></tr></table>`;

/** Overzichtskader met rijen label / waarde */
function summary(title, rows) {
  const body = rows
    .filter((r) => r[1] !== null && r[1] !== undefined && r[1] !== '')
    .map(
      (r, i, a) => `
      <tr>
        <td width="38%" valign="top" style="padding:11px 0;${i < a.length - 1 ? `border-bottom:1px solid ${C.line};` : ''}font:11px/1.5 ${SANS};letter-spacing:1.5px;text-transform:uppercase;color:${C.grey}">${esc(r[0])}</td>
        <td valign="top" style="padding:11px 0;${i < a.length - 1 ? `border-bottom:1px solid ${C.line};` : ''}font:14px/1.6 ${SANS};color:${C.text}">${r[2] ? r[1] : esc(r[1])}</td>
      </tr>`
    )
    .join('');
  return `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.box}" style="background:${C.box};border:1px solid ${C.line};border-radius:14px">
  <tr><td style="padding:20px 22px 12px">
    <div style="font:bold 11px ${SANS};letter-spacing:2.5px;text-transform:uppercase;color:${C.peach};padding-bottom:6px">${esc(title)}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${body}</table>
  </td></tr>
</table>`;
}

/** Genummerde stappen */
function steps(list) {
  return list
    .map(
      (s, i) => `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
  <td width="44" valign="top" style="padding:0 0 16px">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
      <td width="30" height="30" align="center" valign="middle" bgcolor="${C.peach}" style="${GRAD};border-radius:50%;font:bold 13px ${SANS};color:${C.ink};width:30px;height:30px">${i + 1}</td>
    </tr></table>
  </td>
  <td valign="top" style="padding:0 0 16px">
    <div style="font:bold 14px/1.5 ${SANS};color:${C.text}">${esc(s[0])}</div>
    <div style="font:14px/1.65 ${SANS};color:${C.soft}">${esc(s[1])}</div>
  </td>
</tr></table>`
    )
    .join('');
}

/** Omhulsel: achtergrond, wordmerk, kaart, voettekst */
function shell({ preheader, inner, footer }) {
  return `<!DOCTYPE html>
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark">
<meta name="supported-color-schemes" content="dark light">
<title>KTND Vendings</title>
</head>
<body style="margin:0;padding:0;background:${C.bg}" bgcolor="${C.bg}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${C.bg};font-size:1px;line-height:1px">${esc(preheader)}&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.bg}" style="background:${C.bg}">
<tr><td align="center" style="padding:34px 12px">
  <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px">
    <tr><td align="center" style="padding:0 0 22px">
      <div style="font:normal 32px/1 ${SERIF};letter-spacing:8px;color:${C.peach}">KTND</div>
      <div style="font:11px/1 ${SANS};letter-spacing:9px;color:${C.cream};padding-top:8px">VENDINGS</div>
    </td></tr>
    <tr><td bgcolor="${C.card}" style="background:${C.card};border:1px solid ${C.line};border-radius:20px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr><td height="3" style="height:3px;line-height:3px;font-size:3px;${GRAD};border-radius:20px 20px 0 0" bgcolor="${C.peach}">&nbsp;</td></tr>
        <tr><td style="padding:36px 34px 32px">${inner}</td></tr>
      </table>
    </td></tr>
    <tr><td align="center" style="padding:24px 20px 0;font:12px/1.8 ${SANS};color:${C.grey}">${footer}</td></tr>
  </table>
</td></tr>
</table>
</body>
</html>`;
}

const contactBlock = (s) => `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="font:14px/1.9 ${SANS};color:${C.soft}">
  <span style="color:${C.grey}">E-mail</span>&nbsp;&nbsp;<a href="mailto:${esc(s.email)}" style="color:${C.peach};text-decoration:none">${esc(s.email)}</a><br>
  <span style="color:${C.grey}">Telefoon</span>&nbsp;&nbsp;<a href="tel:${esc(telRaw(s.telefoon))}" style="color:${C.peach};text-decoration:none">${esc(s.telefoon)}</a><br>
  <span style="color:${C.grey}">Bereikbaar</span>&nbsp;&nbsp;${esc(s.bereikbaarheid)}
</td></tr></table>`;

/** Bevestigingsmail naar de aanvrager */
function confirmMail(d, s) {
  const voornaam = first(d.naam);
  const inner = `
${h1(`Bedankt voor je aanvraag${voornaam ? ', ' + esc(voornaam) : ''}!`)}
${p('We hebben je aanvraag voor een vending machine goed ontvangen. Fijn dat je interesse hebt in KTND Vendings. We bekijken je gegevens en nemen zo snel mogelijk persoonlijk contact met je op.')}
${gap(8)}
${summary('Jouw aanvraag', [
  ['Type locatie', d.type],
  ['Bedrijf', d.bedrijf],
  ['Personen per dag', String(d.personen)],
  ['Telefoon', d.telefoon],
  ['E-mail', d.email],
  ['Opmerking', d.bericht ? esc(d.bericht).replace(/\n/g, '<br>') : '', true],
])}
${gap(28)}
${h2('Wat gebeurt er nu?')}
${steps([
  ['We bekijken je aanvraag', 'We kijken naar je locatie en het aantal bezoekers om te bepalen welke machine en welk assortiment het best past.'],
  ['We nemen contact met je op', 'In een kort gesprek bespreken we je wensen, de beste plek voor de machine en het assortiment.'],
  ['We plaatsen en onderhouden de machine', 'De plaatsing is gratis. Wij zorgen voor het bijvullen, het onderhoud en een snelle opvolging bij storingen.'],
])}
${gap(6)}
${p('Wil je iets toevoegen aan je aanvraag, of heb je intussen een vraag? Antwoord gewoon op deze e-mail, dan lezen wij mee.')}
${gap(14)}
${divider}
${gap(22)}
<div style="font:bold 11px ${SANS};letter-spacing:2.5px;text-transform:uppercase;color:${C.peach};padding-bottom:8px">Contact</div>
${contactBlock(s)}
${gap(22)}
${p('Met vriendelijke groeten,<br><span style="color:' + C.cream + '">Het team van KTND Vendings</span>', 'margin:0')}`;

  const footer = `Je ontvangt deze e-mail omdat je een aanvraag deed via <a href="${SITE}" style="color:${C.peach};text-decoration:none">ktnd-vendings.be</a>.<br>We gebruiken je gegevens enkel om je aanvraag te behandelen.`;

  const text = [
    `Bedankt voor je aanvraag${voornaam ? ', ' + voornaam : ''}!`,
    '',
    'We hebben je aanvraag voor een vending machine goed ontvangen. We bekijken je gegevens en nemen zo snel mogelijk persoonlijk contact met je op.',
    '',
    'JOUW AANVRAAG',
    `Type locatie: ${d.type}`,
    d.bedrijf ? `Bedrijf: ${d.bedrijf}` : null,
    `Personen per dag: ${d.personen}`,
    `Telefoon: ${d.telefoon}`,
    `E-mail: ${d.email}`,
    d.bericht ? `Opmerking: ${d.bericht}` : null,
    '',
    'WAT GEBEURT ER NU?',
    '1. We bekijken je aanvraag en je locatie.',
    '2. We nemen contact met je op om je wensen en het assortiment te bespreken.',
    '3. We plaatsen en onderhouden de machine. De plaatsing is gratis.',
    '',
    'Wil je iets toevoegen of heb je een vraag? Antwoord gewoon op deze e-mail.',
    '',
    `E-mail: ${s.email}`,
    `Telefoon: ${s.telefoon}`,
    s.bereikbaarheid,
    '',
    'Met vriendelijke groeten,',
    'Het team van KTND Vendings',
    SITE,
  ].filter((x) => x !== null).join('\n');

  return {
    subject: 'We hebben je aanvraag ontvangen – KTND Vendings',
    html: shell({ preheader: 'We hebben je aanvraag ontvangen en nemen zo snel mogelijk contact met je op.', inner, footer }),
    text,
  };
}

/** Interne melding naar KTND bij een nieuwe aanvraag */
function notifyMail(d, s) {
  const inner = `
${h1('Nieuwe aanvraag via de website')}
${p(`<span style="color:${C.cream}">${esc(d.naam)}</span>${d.bedrijf ? ' van ' + esc(d.bedrijf) : ''} vraagt een vending machine aan. Neem snel contact op.`)}
${gap(6)}
${summary('Gegevens', [
  ['Naam', d.naam],
  ['Bedrijf', d.bedrijf],
  ['E-mail', `<a href="mailto:${esc(d.email)}" style="color:${C.peach};text-decoration:none">${esc(d.email)}</a>`, true],
  ['Telefoon', `<a href="tel:${esc(telRaw(d.telefoon))}" style="color:${C.peach};text-decoration:none">${esc(d.telefoon)}</a>`, true],
  ['Type locatie', d.type],
  ['Personen per dag', String(d.personen)],
  ['Bericht', d.bericht ? esc(d.bericht).replace(/\n/g, '<br>') : '', true],
])}
${gap(26)}
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
  <td>${button('mailto:' + d.email, 'Antwoorden')}</td>
  <td width="12">&nbsp;</td>
  <td>${button('tel:' + telRaw(d.telefoon), 'Bellen')}</td>
</tr></table>`;
  const footer = 'Automatische melding van het aanvraagformulier op ktnd-vendings.be. De aanvraag staat ook in het dashboard onder Aanvragen.';
  const text = [
    'Nieuwe aanvraag via de website',
    `Naam: ${d.naam}`,
    d.bedrijf ? `Bedrijf: ${d.bedrijf}` : null,
    `E-mail: ${d.email}`,
    `Telefoon: ${d.telefoon}`,
    `Type locatie: ${d.type}`,
    `Personen per dag: ${d.personen}`,
    d.bericht ? `Bericht: ${d.bericht}` : null,
  ].filter((x) => x !== null).join('\n');
  return {
    subject: `Nieuwe aanvraag: ${d.naam}${d.bedrijf ? ' (' + d.bedrijf + ')' : ''}`,
    html: shell({ preheader: `Nieuwe aanvraag van ${d.naam}`, inner, footer }),
    text,
  };
}

module.exports = { confirmMail, notifyMail };
