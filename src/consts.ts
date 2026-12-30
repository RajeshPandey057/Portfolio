// Central site + SEO configuration.
// Imported across pages, layouts, structured data, and AI/discovery endpoints.

export const SITE_TITLE = 'Rajesh Pandey';
export const SITE_TAGLINE = 'Lead Technical Engineer';
export const SITE_DESCRIPTION =
	'Lead Technical Engineer building dependable healthcare platforms across cloud architecture, backend services, mobile apps, migrations, and production integrations.';

// Canonical production origin. Keep in sync with `site` in astro.config.mjs.
export const SITE_URL = 'https://rajeshpandey.dev';

// Where Enma links go (homepage section, footer, command menu, llms.txt).
export const ENMA_URL = 'https://enma.rajeshpandey.dev/';
export const ENMA_SOURCE_URL = 'https://github.com/RajeshPandey057/enma';

// BCP-47 page language and Open Graph locale.
export const SITE_LANG = 'en';
export const SITE_LOCALE = 'en_US';

// Default Open Graph / Twitter share image (generated into /public by scripts/generate-assets.mjs).
export const OG_IMAGE = {
	src: '/og.png',
	width: 1200,
	height: 630,
	alt: 'Rajesh Pandey, Lead Technical Engineer building cloud, backend, and mobile systems for healthcare platforms.',
};

// The person this site is about. Powers schema.org Person/ProfilePage and meta tags.
export const AUTHOR = {
	name: 'Rajesh Pandey',
	givenName: 'Rajesh',
	familyName: 'Pandey',
	jobTitle: 'Lead Technical Engineer',
	email: 'hello@rajeshpandey.dev',
	// A real square portrait re-encoded for social/structured-data use.
	image: '/portrait-512.jpg',
	location: {
		locality: 'Surat',
		region: 'Gujarat',
		country: 'India',
		countryCode: 'IN',
	},
	sameAs: [
		'https://github.com/RajeshPandey057',
		'https://www.linkedin.com/in/rajeshpandey057/',
	],
	knowsAbout: [
		'Cloud Architecture',
		'Backend Engineering',
		'Mobile Development',
		'Node.js',
		'TypeScript',
		'React Native',
		'Google Cloud Platform',
		'Cloud Functions',
		'Pub/Sub',
		'Elasticsearch',
		'Stripe',
		'REST APIs',
		'CI/CD',
		'DevOps',
		'System Migrations',
		'Healthcare Technology',
		'Technical Leadership',
	],
};

// Current employer used for Organization and worksFor structured data.
export const ORG = {
	name: 'Allia Health Group',
};

// Prior workplaces, surfaced in the Person knowsAbout / worksFor history narrative.
export const PAST_ORGS = [
	{ name: 'HelloWellness' },
	{ name: 'Medsi' },
	{ name: 'Tata Consultancy Services' },
];

export const SOCIAL = {
	github: 'https://github.com/RajeshPandey057',
	linkedin: 'https://www.linkedin.com/in/rajeshpandey057/',
	email: 'mailto:hello@rajeshpandey.dev',
};

// Topical identity terms used by discovery content such as llms.txt.
export const SITE_KEYWORDS = [
	'Rajesh Pandey',
	'Lead Technical Engineer',
	'Cloud Architect',
	'Backend Engineer',
	'Healthcare technology engineer',
	'Node.js',
	'TypeScript',
	'React Native',
	'Google Cloud Platform',
	'Stripe integration',
	'Software architecture',
];
