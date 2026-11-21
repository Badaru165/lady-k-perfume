// PLACEHOLDERS. Replace every value below with your sister's real details.

export const contact = {
  email: 'jimarthabadaru47@gmail.com',
  phone: '+234 9132352382',

  // Digits only, with the country code and no plus sign, for example
  // '2348012345678'. Leave as '' to hide the WhatsApp link.
  whatsapp: '',

  address: ['Your street address', 'City, State, Country'],

  hours: ['Monday to Saturday: 9am to 6pm', 'Sunday: closed'],

  // Leave a url as '' to hide that link. Use the full address, for example
  // 'https://www.instagram.com/yourshop'.
  social: [
    { label: 'Instagram', url: '' },
    { label: 'TikTok', url: '' },
    { label: 'Facebook', url: '' },
  ],
}

// Turns '+234 000 000 0000' into '+2340000000000' for tel: links.
export function phoneHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`
}