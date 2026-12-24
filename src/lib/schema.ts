import { site } from './data';

/** Confirmed facts only. The registered name is left out until legalNameNote is cleared. */
export const organization = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${site.domain}/#organization`,
  name: site.brand,
  url: site.domain,
  logo: `${site.domain}/apple-touch-icon.png`,
  telephone: site.phone.href.replace('tel:', ''),
  email: site.email.display,
  address: {
    '@type': 'PostalAddress',
    streetAddress: site.address.line1,
    addressLocality: site.address.city,
    addressRegion: site.address.state,
    postalCode: site.address.pin,
    addressCountry: 'IN',
  },
  sameAs: Object.values(site.social),
  ...(site.legalNameNote === null ? { legalName: site.legalName } : {}),
};
