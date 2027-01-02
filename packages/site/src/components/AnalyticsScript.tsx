'use client';

import { useEffect } from 'react';

const PROD_HOSTNAMES = new Set(['www.elecmonkey.com', 'elecmonkey.com']);

export default function AnalyticsScript() {
  useEffect(() => {
    if (!PROD_HOSTNAMES.has(window.location.hostname)) {
      return;
    }

    const umami = document.createElement('script');
    umami.src = 'https://lh.elecmonkey.com/script.js';
    umami.defer = true;
    umami.dataset.websiteId = '703c2fe3-1b54-4a32-8503-37976cbed672';

    const ato = document.createElement('script');
    ato.src = 'https://ato.elecmonkey.com/ato.js';
    ato.defer = true;
    ato.dataset.site = '703c2fe3-1b54-4a32-8503-37976cbed672';

    document.head.append(umami, ato);

    return () => {
      umami.remove();
      ato.remove();
    };
  }, []);

  return null;
}
