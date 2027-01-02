// The Framer text, except for the lines about how this website runs: it has its own hosting and
// form, and it counts visits with Cloudflare Web Analytics, which sets no cookies.
export const legal = [
  {
    id: 'privacy', title: 'Privacy policy',
    intro: 'This policy explains how Achilleas Makris, who runs Unfazed in Larissa, Greece (“we”, “us”), collects and uses personal information when you visit this website or get in touch with us.',
    blocks: [
      { title: 'Information we collect', text: 'We collect the details you choose to share through our contact form, such as your name, email address, company and project information. We also count visits with Cloudflare Web Analytics: the page you open, the site that sent you, your approximate location, and your type of device and browser. It sets no cookies, and we see totals, not individual people. We do not run advertising tools on this website.' },
      { title: 'How we use it', text: 'We use your information to reply to enquiries, provide our services and improve this website. We do not sell your personal information. We rely on our legitimate interest in answering you and in knowing how this website is used and, if we work together, on our contract with you. Our hosting provider, Cloudflare, which also runs the visit statistics, and the service that delivers form messages to us by email process the information for us.' },
      { title: 'Your rights', text: 'You may have the right to access, correct or delete your personal information, and to object to how we use it. To make a request, email office@unfazed.studio. You can also complain to your data protection authority, which in Greece is the Hellenic Data Protection Authority.' },
    ],
  },
  {
    id: 'terms', title: 'Terms of use',
    intro: 'By using this website you agree to these terms. If you do not agree, please do not use the site.',
    blocks: [
      { title: 'Content and ownership', text: 'All content on this website, including text, images and case studies, belongs to Achilleas Makris or the clients of Unfazed and may not be reused without permission.' },
      { title: 'Liability', text: 'We work hard to keep the information on this site accurate, but it is provided as is. As far as the law allows, we are not liable for losses that come from relying on it. These terms are governed by Greek law and do not limit any rights the law gives you.' },
    ],
  },
  {
    id: 'cookies', title: 'Cookies',
    intro: 'We do not use advertising or tracking cookies on this website. Our visit statistics work without cookies. If we add a tool that needs cookies, we will update this page and ask for your consent where the law requires it.',
    blocks: [
      { title: 'Managing cookies', text: 'You can block or delete cookies in your browser settings at any time. Some parts of the site may not work as expected without them.' },
    ],
  },
] as const;
