export const services = [
  {
    slug: 'websites',
    accent: '#6C5CE7',
    image: '/services/websites.webp',
    title: 'Websites & web apps',
    icon: 'globe',
    short:
      'Distinctive websites and web apps that make your work easy to explore and give customers a clear next step.',
    body: 'From a focused landing page to a complete web app, we build around what your customers need to do. Your brand, content and key journeys come together in a responsive experience, with performance, accessibility and search in mind.',
    deliverables: [
      'Design system and responsive UI built to your brand',
      'Next.js or React front end with server rendering for SEO',
      'CMS or headless content wiring so you can edit without us',
      'Deployed on Vercel with analytics and a staging branch',
    ],
    stack: ['Next.js', 'React', 'Tailwind', 'Vercel'],
  },
  {
    slug: 'automation',
    accent: '#5B7CFA',
    image: '/services/automation.webp',
    title: 'Workflow automation',
    icon: 'workflow',
    short:
      'Connect your tools, route enquiries and move information with less repetitive work.',
    body: 'Enquiries, documents, updates and reports often pass through several tools. We map the handoffs, connect the right systems and give your team a way to see what ran, what needs attention and where to step in.',
    deliverables: [
      'Workflow automation across your existing tools',
      'Document and receipt ingestion with OCR plus AI extraction',
      'Scheduled jobs, webhooks and two-way API sync',
      'Internal dashboards so you can see what ran and what failed',
    ],
    stack: ['n8n', 'Python', 'Webhooks', 'Postgres'],
  },
  {
    slug: 'chatbots',
    accent: '#8B5CF6',
    image: '/services/chatbots.webp',
    title: 'Chatbots & assistants',
    icon: 'chat',
    short:
      'Help customers find answers from your content and reach a person when they need one.',
    body: 'Give customers a useful starting point for questions, bookings and product information. We connect the assistant to your approved content, test important conversations and build a clear handover when a person needs to help.',
    deliverables: [
      'Answers grounded in your approved documents and content',
      'WhatsApp, Telegram, web widget or in-app deployment',
      'Handover to a human agent when confidence drops',
      'Conversation logs and an evaluation suite you can run',
    ],
    stack: ['Claude', 'OpenAI', 'RAG', 'Vector DB'],
  },
  {
    slug: 'mobile-apps',
    accent: '#6366F1',
    image: '/services/mobile-apps.webp',
    title: 'Mobile apps',
    icon: 'phone',
    short:
      'Android products with design, development and Google Play publishing handled together.',
    body: 'We build and publish our own Android apps, so we bring that practical experience to yours. We plan the core journeys, build a working version to review and help prepare the testing, store listing and rollout.',
    deliverables: [
      'Android app from concept to a published Play listing',
      'Store assets: icon, feature graphic, screenshots, copy',
      'Data safety declaration, privacy policy and content rating',
      'Crash reporting, analytics and a staged rollout plan',
    ],
    stack: ['Flutter', 'Kotlin', 'Firebase', 'Play Console'],
  },
]

// No public price list — every quote is scoped on a call. These explain how.
export const pricingFactors = [
  { icon: 'scope', title: 'Scope', body: 'How many screens, pages or flows, and how much is custom versus proven building blocks.' },
  { icon: 'plug', title: 'Integrations', body: 'Payments, logins, APIs, dashboards. Every moving part is listed in the quote.' },
  { icon: 'clock', title: 'Timeline', body: 'A normal pace costs less than a rush. Tell us the real deadline and we plan around it.' },
  { icon: 'shield', title: 'Support', body: 'One-off delivery, 30 days of fixes, or an ongoing monthly retainer. You choose.' },
]

export const quoteSteps = [
  { title: 'Share the idea', body: 'Send the form or a WhatsApp message. A few lines are enough.' },
  { title: '20-minute call', body: 'We ask the right questions and suggest the leanest version that works.' },
  { title: 'Fixed written quote', body: 'Within 24 hours: scope, timeline and price in PKR or USD. No surprises later.' },
]

export const pricingPromises = [
  'Fixed quote before any work starts',
  'Pay in PKR or USD',
  'Milestone payments, not all upfront',
  'We tell you if a smaller build will do',
]

export const whyAi = [
  { stat: '10x', title: 'Speed', body: 'Prototypes in hours, production in weeks. AI writes the scaffolding; we own the architecture.' },
  { stat: '60%', title: 'Cost', body: 'Fewer billable hours on boilerplate means the budget goes into the parts that actually differentiate you.' },
  { stat: '100%', title: 'Quality', body: 'Every generated line is reviewed, typed and tested. Speed without the slop is the whole discipline.' },
]
