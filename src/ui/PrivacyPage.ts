import { trackCheckoutClick, withUtm } from '../analytics';

const CONTACT_EMAIL = 'support@launchpad.pro';
const TRIBUTE_PAY_URL = 'https://web.tribute.tg/s/1dXM';
const VERCEL_PRIVACY_URL = 'https://vercel.com/legal/privacy-policy';

export function mountPrivacyPage(appRoot: HTMLDivElement): void {
  document.documentElement.classList.add('mode-landing', 'mode-privacy');
  document.title = 'Privacy Policy — SnowFlake';

  const payUrl = withUtm(TRIBUTE_PAY_URL);

  const page = document.createElement('div');
  page.className = 'landing-page privacy-page';
  page.innerHTML = `
    <header class="land-nav">
      <a href="/" class="land-logo" aria-label="SnowFlake home">
        <span aria-hidden="true">❄️</span>
        <span>SnowFlake</span>
        <span class="land-badge">v2.4</span>
      </a>
      <nav class="land-links" aria-label="Main">
        <a href="/#demo">Demo</a>
        <a href="/#features">Features</a>
        <a href="/#download">Download</a>
        <a href="/privacy" aria-current="page">Privacy</a>
      </nav>
      <div class="land-nav-actions">
        <a href="/" class="sf-btn sf-btn-small">← Back to site</a>
      </div>
    </header>

    <main class="privacy-main">
      <article class="privacy-card">
        <p class="privacy-eyebrow">❄️ SnowFlake</p>
        <h1>Privacy Policy</h1>
        <p class="privacy-updated">Last updated: <time datetime="2026-12-08">December 8, 2026</time></p>

        <p class="privacy-lede">
          SnowFlake is a winter overlay and live wallpaper for macOS, Windows, Linux, Android and the web.
          This page explains what the app and this website do with data — plainly, and without claiming
          certifications we do not have.
        </p>

        <h2>The desktop app</h2>
        <p>
          SnowFlake draws snow over your desktop. To make the snow pile up on window edges, it reads the
          <strong>geometry of your open windows</strong> — their position and size, whether they are fullscreen,
          and the location of your screen, Dock or taskbar.
        </p>
        <p>
          It does not read window titles or contents, your files, documents, keystrokes, clipboard, or browsing
          history. It does not ask for access to your Documents or Desktop folders. Settings and any custom plow
          image you add are stored locally on your device. The desktop app does not include the website analytics
          described below.
        </p>

        <h2>This website and the browser demo</h2>
        <p>
          The SnowFlake landing page and browser demo use <strong>Vercel Web Analytics</strong> to understand
          page-level traffic. This may include the pages you visit, the site that referred you, general device and
          browser information, and an approximate location derived from your request. Vercel processes standard
          request data, including IP addresses, to provide hosting and analytics. We do not use this analytics to
          identify you personally, and the demo does not require an account.
        </p>
        <p>
          The demo does not upload resumes, documents, or other files. If you choose a custom plow image in the
          demo, the background removal and cropping happen <strong>in your browser</strong>; the image is not sent
          to us.
        </p>
        <p>
          Your language choice is stored in your browser's local storage. If you enter the access code from
          the Snowflake_app channel to unlock downloads, the code is sent to our verification endpoint and
          compared with the configured access code; we do not save it on this site. We do not set advertising
          cookies or sell personal data.
        </p>

        <h2>Downloads and purchases</h2>
        <p>
          SnowFlake is sold as a $3.50 one-time purchase via <strong>Tribute</strong>. When you buy, Tribute
          collects and processes your Telegram account and payment information under its own terms; we do not
          receive or store your full card details. After payment you receive an invite to the private
          Snowflake_app Telegram channel, where the pinned post contains the installer links and the access
          code for this site.
        </p>

        <h2>Service providers</h2>
        <ul>
          <li>
            <strong>Vercel</strong> — website hosting and page analytics.
            <a href="${VERCEL_PRIVACY_URL}" target="_blank" rel="noopener noreferrer">Vercel Privacy Policy</a>
          </li>
          <li>
            <strong>Tribute</strong> — one-time payment processing via Telegram; after payment, access to the
            private Snowflake_app channel with installers and the access code.
            <a href="${payUrl}" target="_blank" rel="noopener noreferrer">SnowFlake checkout on Tribute</a>
          </li>
        </ul>

        <h2>Your choices</h2>
        <p>
          You can clear the language data stored by this site at any time by clearing site data in your browser.
          To exercise a privacy right or ask a question about this policy, contact us. Depending on where you
          live, you may have rights to access, correct, or delete personal data; where the data is held by a
          service provider such as Tribute, we can point you to the right request channel.
        </p>

        <h2>Contact</h2>
        <p>
          Privacy questions:
          <a href="mailto:${CONTACT_EMAIL}?subject=SnowFlake%20privacy%20question">${CONTACT_EMAIL}</a>
        </p>

        <h2>Changes to this policy</h2>
        <p>
          We may update this page if the app or the services it uses change. The date at the top shows the latest
          revision.
        </p>
      </article>
    </main>

    <footer class="land-footer">
      <span>© 2026 SnowFlake. All rights reserved.</span>
      <span class="privacy-footer-links">
        <a href="/privacy" aria-current="page">Privacy</a>
        <a href="${payUrl}" target="_blank" rel="noopener noreferrer">Buy via Tribute</a>
        <a href="/#download">Download</a>
      </span>
    </footer>
  `;

  appRoot.appendChild(page);

  // Funnel attribution: clicks on the Tribute checkout links fire
  // `checkout_click` with the UTMs captured on the landing page.
  page.addEventListener('click', (e) => {
    const anchor = (e.target as HTMLElement | null)?.closest?.('a');
    const href = anchor?.getAttribute('href') || '';
    if (href.includes('web.tribute.tg/s/')) {
      trackCheckoutClick('snowflake');
    }
  });
}
