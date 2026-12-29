import { captureUtmParams } from '../../utils/attribution'

const AD_SOURCE_MAP = {
  google: 'Google',
  facebook: 'Facebook',
  fb: 'Facebook',
  linkedin: 'Linkedin',
  twitter: 'Twitter',
  x: 'Twitter',
}

// Click IDs are the most reliable signal (present whenever the platform's own
// tracking is on the link, even without UTM params); utm_source is the
// fallback for anything else.
export function detectCrmSource() {
  const params = new URLSearchParams(window.location.search)
  if (params.get('gclid')) return 'Google'
  if (params.get('fbclid')) return 'Facebook'
  if (params.get('li_fat_id')) return 'Linkedin'
  if (params.get('twclid')) return 'Twitter'

  const utm = captureUtmParams()
  if (utm.utm_source) {
    return AD_SOURCE_MAP[utm.utm_source.toLowerCase()] || 'Website'
  }
  return 'Website'
}
