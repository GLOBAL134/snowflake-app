interface ApiRequest {
  method?: string;
  body?: { code?: string; license_key?: string } | string;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

const RELEASE_BASE = 'https://github.com/GLOBAL134/snowflake-app/releases/download/v2.4.0';

const DOWNLOAD_URLS = {
  macPkg: `${RELEASE_BASE}/SnowFlake-2.4.0-arm64.pkg`,
  macDmg: `${RELEASE_BASE}/SnowFlake-2.4.0-arm64.dmg`,
  winExe: `${RELEASE_BASE}/SnowFlake-Setup-2.4.0-x64.exe`,
  linuxDeb: `${RELEASE_BASE}/snowflake-crossplatform_2.4.0_amd64.deb`,
  linuxAppImage: `${RELEASE_BASE}/SnowFlake-2.4.0.AppImage`,
  androidApk: `${RELEASE_BASE}/SnowFlake-Android.apk`,
  iosIpa: `${RELEASE_BASE}/SnowFlake-iOS-unsigned.ipa`
};

function readCode(req: ApiRequest): string {
  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body) as { code?: string; license_key?: string };
    } catch {
      body = {};
    }
  }
  if (!body || typeof body !== 'object') return '';
  return (body.code || body.license_key || '').trim();
}

export default function handler(req: ApiRequest, res: ApiResponse): void {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }

  const provided = readCode(req);
  if (!provided) {
    res.status(400).json({ ok: false, error: 'Access code is required' });
    return;
  }

  // Delivery model: the buyer pays $3.50 one-time via Tribute
  // (https://web.tribute.tg/s/1dXM), gets an invite to the private
  // Snowflake_app Telegram channel, and finds the installers plus the
  // access code in the pinned post. This endpoint compares the submitted
  // code with the ACCESS_CODE env set in Vercel.
  const expected = (process.env.ACCESS_CODE || process.env.SNOWFLAKE_ACCESS_CODE || '')
    .trim()
    .toUpperCase();

  if (!expected) {
    res.status(503).json({
      ok: false,
      error: 'code_not_configured',
      message:
        'Downloads are delivered in the private Snowflake_app Telegram channel — installer links and the access code are in the pinned post.'
    });
    return;
  }

  if (provided.toUpperCase() !== expected) {
    res.status(403).json({ ok: false, error: 'Invalid access code' });
    return;
  }

  res.status(200).json({ ok: true, downloads: DOWNLOAD_URLS });
}
