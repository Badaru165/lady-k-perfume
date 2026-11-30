export const contact = {
  email: 'kejokpa@gmail.com',

  phone: '+234 705 147 8596',

  // Digits only, including country code.
  whatsapp: '2347061478596',

  address: [
    '138 Ekenwan Rd, Ogogugbo',
    'Benin City 300102, Edo, Nigeria',
  ],

  hours: ['Monday to Saturday: 9am to 6pm', 'Sunday: closed'],

  social: [
    { label: 'Instagram', url: '' },
    {
      label: 'TikTok',
      url: 'https://www.tiktok.com/@ladykbodyempire?_r=1&_t=ZS-9Bp0hxSBuIm',
    },
    { label: 'Facebook', url: '' },
  ],
}

// Turns a phone number into a valid tel: link.
export function phoneHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`
}