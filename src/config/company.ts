// Replace these blank values only after the company confirms its contact details.
export const companyContact = {
  phone: '',
  email: '',
  whatsappNumber: '', // International digits without a leading +.
  officeAddress: '',
  businessHours: '',
} as const;

export const contactPlaceholders = {
  phone: 'Phone number to be added',
  email: 'Email address to be added',
  whatsapp: 'WhatsApp contact to be added',
  officeAddress: 'Office address to be added',
  businessHours: 'Business hours to be added',
} as const;

export const getWhatsAppUrl = (message: string) =>
  companyContact.whatsappNumber
    ? `https://wa.me/${companyContact.whatsappNumber}?text=${encodeURIComponent(message)}`
    : null;