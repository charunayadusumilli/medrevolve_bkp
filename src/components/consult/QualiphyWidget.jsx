import React, { useEffect } from 'react';
import { Video } from 'lucide-react';

// MedRevolve Qualiphy clinic widget (clinicId 6191) — the on-page consult form.
const QUIDGET_SRC = 'https://app.qualiphy.me/scripts/quidget_disclosure.js';
const QUIDGET_FORMSRC =
  'https://app.qualiphy.me/qualiphy-widget?clinic=Med Revolve&clinicId=6191&first_name=&last_name=&email=&phone_number=&gender=&exams=selectable&tele_state_required=true&token=ed075bd3b6b8adafb90dbe584feecd0d69c007e0';
const EXAM_HOURS =
  '[{"SUN":{"FROM":"00:00","TO":"23:59","isDaySelected":true}},{"MON":{"FROM":"00:00","TO":"23:59","isDaySelected":true}},{"TUE":{"FROM":"00:00","TO":"23:59","isDaySelected":true}},{"WED":{"FROM":"00:00","TO":"23:59","isDaySelected":true}},{"THU":{"FROM":"00:00","TO":"23:59","isDaySelected":true}},{"FRI":{"FROM":"00:00","TO":"23:59","isDaySelected":true}},{"SAT":{"FROM":"00:00","TO":"23:59","isDaySelected":true}}]';

export default function QualiphyWidget({ className = '' }) {
  useEffect(() => {
    if (!document.getElementById('qualiphy-style')) {
      const link = document.createElement('link');
      link.id = 'qualiphy-style';
      link.rel = 'stylesheet';
      link.href =
        'https://firebasestorage.googleapis.com/v0/b/qualiphy-web-d918b.appspot.com/o/style-v4.css?alt=media&token=34735782-16e8-4a2f-9eaa-426d65af48b2';
      document.head.appendChild(link);
    }

    const loadScript = (id, src, onload) => {
      if (!document.getElementById(id)) {
        const script = document.createElement('script');
        script.id = id;
        script.src = src;
        script.onload = onload;
        document.body.appendChild(script);
      } else if (onload) {
        onload();
      }
    };

    loadScript('moment-js', 'https://cdnjs.cloudflare.com/ajax/libs/moment.js/2.29.1/moment.min.js', () => {
      if (!document.getElementById('qualiphy-script')) {
        const script = document.createElement('script');
        script.id = 'qualiphy-script';
        script.type = 'text/javascript';
        script.src = QUIDGET_SRC;
        script.setAttribute('data-formsrc', QUIDGET_FORMSRC);
        script.setAttribute('data-timezone', '-4');
        script.setAttribute('data-examhours', EXAM_HOURS);
        document.body.appendChild(script);
      }
    });

    return () => {
      const script = document.getElementById('qualiphy-script');
      if (script) script.remove();
    };
  }, []);

  return (
    <div className={className}>
      <div className="flex justify-center">
        <div id="main-qualiphy-widget">
          <div
            id="loadFormButton"
            role="button"
            tabIndex={0}
            style={{
              width: '220px',
              height: '50px',
              cursor: 'pointer',
              backgroundColor: '#4A6741',
              color: 'white',
              borderRadius: '12px',
              fontWeight: 600,
              fontSize: '15px',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '8px',
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') window.showDisclosureModal?.();
            }}
            onClick={() => window.showDisclosureModal?.()}
          >
            <Video className="h-4 w-4" />
            Start consultation
          </div>
        </div>
        <p style={{ display: 'none' }} id="not-available">
          Not available at this time
        </p>
      </div>
      <p className="mt-4 text-center text-xs leading-relaxed text-[#5A6B5A]">
        By proceeding you agree to Qualiphy&apos;s{' '}
        <a
          href="https://qualiphy.me/qualiphy-terms-of-use/qualiphy-patient-telehealth-consent-and-liability-release/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#4A6741] underline"
        >
          Telehealth Consent
        </a>
        . Please be in a private space before starting.
      </p>
    </div>
  );
}