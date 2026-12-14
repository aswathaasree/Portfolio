/**
 * Centralized portfolio configuration.
 * Update your verified contact links, resume PDF path, and contact form endpoint here.
 * Leave fields as null / false until ready so the site never shows broken links or fake states.
 */
window.PORTFOLIO_CONFIG = {
  resume: {
    // Once your PDF is inside /resume/, set available: true and filePath: 'resume/your-file.pdf'
    available: false,
    filePath: null,
    downloadLabel: 'Download Resume',
    unavailableLabel: 'Resume PDF — Coming Soon',
    helperNote: 'Resume document will be linked here once the PDF file is uploaded.',
  },

  contact: {
    // Add your verified details when ready (e.g., 'you@example.com', 'https://linkedin.com/in/...')
    email: null,
    linkedinUrl: null,
    githubUrl: null,

    // Set formConfigured: true once /api/contact (Cloudflare Pages Function) or a Formspree URL is ready
    formConfigured: false,
    endpoint: '/api/contact',
  },
};
