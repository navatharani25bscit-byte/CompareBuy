import { useEffect, useState } from 'react';
import { DownloadIcon, SmartphoneIcon, ShieldCheckIcon, InfoIcon } from './Icons';

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ApkDownloadBanner() {
  const [apkInfo, setApkInfo] = useState({
    loading: true,
    available: false,
    filename: 'comparebuy-legal-awareness.apk',
    sizeBytes: 0,
    downloadUrl: '/downloads/comparebuy-legal-awareness.apk',
  });

  useEffect(() => {
    let active = true;
    fetch('/api/apk-status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setApkInfo({ loading: false, ...data });
      })
      .catch(() => {
        if (active) {
          setApkInfo((prev) => ({ ...prev, loading: false }));
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'http://localhost:5173';
  const fullDownloadUrl = `${origin}${apkInfo.downloadUrl}`;

  return (
    <div className="card apk-download-card" id="apk-download">
      <div className="apk-card-left">
        <div className="apk-icon-box" aria-hidden="true">
          <SmartphoneIcon size={24} />
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <h3 style={{ margin: 0 }}>Android APK Download (Localhost)</h3>
            {!apkInfo.loading ? (
              <span className={`badge ${apkInfo.available ? 'badge-safe' : 'badge-warn'}`}>
                {apkInfo.available ? (
                  <>
                    <ShieldCheckIcon size={13} />
                    <span>Ready ({formatBytes(apkInfo.sizeBytes)})</span>
                  </>
                ) : (
                  <>
                    <InfoIcon size={13} />
                    <span>Awaiting APK Build</span>
                  </>
                )}
              </span>
            ) : null}
          </div>

          <p style={{ margin: '0.35rem 0 0.4rem', fontSize: '0.9rem', color: 'var(--color-ink-secondary)' }}>
            {apkInfo.available ? (
              <>
                Download <strong>{apkInfo.filename}</strong> directly from this localhost server.
              </>
            ) : (
              <>
                Localhost APK endpoint is configured at <code>{fullDownloadUrl}</code>. No{' '}
                <code>.apk</code> file is currently in <code>Common-Template-main/apk/</code>{' '}
                (Android SDK / Flutter / Java are not installed on this machine to compile an APK).
                Place an <code>.apk</code> build in <code>apk/</code> to download it directly from
                this link.
              </>
            )}
          </p>

          <div style={{ fontSize: '0.8rem', color: 'var(--color-ink-muted)', wordBreak: 'break-all' }}>
            Localhost link:{' '}
            <a
              href={apkInfo.downloadUrl}
              download={apkInfo.filename}
              style={{ color: 'var(--color-brand)', fontWeight: 600 }}
            >
              {fullDownloadUrl}
            </a>
          </div>
        </div>
      </div>

      <div className="apk-card-actions">
        {apkInfo.available ? (
          <a href={apkInfo.downloadUrl} download={apkInfo.filename} className="btn btn-primary">
            <DownloadIcon size={16} />
            <span>Download APK</span>
          </a>
        ) : (
          <a
            href={apkInfo.downloadUrl}
            download={apkInfo.filename}
            className="btn btn-outline"
            title="Place an .apk file inside Common-Template-main/apk/ to enable file download"
          >
            <DownloadIcon size={16} />
            <span>APK Download Link</span>
          </a>
        )}
      </div>
    </div>
  );
}
