export function buildWhatsAppLink({
  phone,
  patientName,
  clinicName,
  dueDate,
  type,
  lang = 'ta',
}) {
  // Strip non-digits and default to India country code (+91) if 10 digits
  const digits = (phone || '').replace(/\D/g, '');
  const formattedPhone = digits.length === 10 ? `91${digits}` : digits;

  let message = '';

  if (lang === 'ta') {
    const typeLabelTa =
      type === 'REFILL'
        ? 'மருந்து மீண்டும் வாங்கும் தேதி (Medicine Refill)'
        : 'மறு பரிசோதனை தேதி (Follow-up Checkup)';

    message =
      `வணக்கம் ${patientName},\n` +
      `${clinicName}-இல் இருந்து அன்பான நினைவூட்டல்.\n\n` +
      `உங்களது அடுத்த ${typeLabelTa}: ${dueDate}.\n` +
      `தயவுசெய்து உங்களுக்கு வசதியான நேரத்தில் கிளினிக்கிற்கு வந்து செல்லவும். ஏதேனும் சந்தேகம் இருந்தால் இந்த எண்ணுக்கு பதில் அனுப்பவும்.\n\n` +
      `நன்றி!`;
  } else {
    const typeLabelEn =
      type === 'REFILL' ? 'medicine refill' : 'follow-up checkup';

    message =
      `Hello ${patientName}, this is a friendly reminder from ${clinicName}. ` +
      `Your ${typeLabelEn} is due on ${dueDate}. Please visit us at your convenience or reply here if you have any questions. Thank you!`;
  }

  return `https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`;
}


export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
}

export function getLocalTodayISO() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60 * 1000);
  return local.toISOString().split('T')[0];
}

export function addDaysISO(days) {
  const d = new Date();
  d.setDate(d.getDate() + Number(days));
  const offset = d.getTimezoneOffset();
  const local = new Date(d.getTime() - offset * 60 * 1000);
  return local.toISOString().split('T')[0];
}
