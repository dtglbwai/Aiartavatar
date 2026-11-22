import { PROJECT_OWNERSHIP_CODE, PROJECT_OWNER_EMAIL } from '../constants';

export const PROPRIETARY_REGISTRY = Object.freeze({
  ownershipCode: PROJECT_OWNERSHIP_CODE,
  ownerEmail: PROJECT_OWNER_EMAIL,
  license: 'PROPRIETARY - ALL RIGHTS RESERVED',
  notice:
    'Unauthorized copying, distribution, replication, reverse engineering, or extraction of code, structure, features, functions, tools, techniques, workflows, systems, technology, or capabilities without prior written permission is strictly prohibited.',
  protectedScope: Object.freeze([
    'source-code',
    'architecture-and-structure',
    'features-and-functions',
    'tools-and-techniques',
    'workflows-and-pipelines',
    'system-capabilities',
    'ui-and-visual-assets',
  ]),
});

const ALLOW_SELECT_SELECTOR = 'input, textarea, select, [contenteditable="true"], pre, code, .allow-copy';

let isInitialized = false;

export function initializeIpProtection(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined' || isInitialized) {
    return;
  }
  isInitialized = true;

  try {
    // Bind immutable ownership watermark to DOM root and global window object
    document.documentElement.dataset.ownershipCode = PROPRIETARY_REGISTRY.ownershipCode;
    document.documentElement.dataset.ownerEmail = PROPRIETARY_REGISTRY.ownerEmail;
    document.documentElement.dataset.license = 'PROPRIETARY_ALL_RIGHTS_RESERVED';

    if (!Object.prototype.hasOwnProperty.call(window, '__TRUEART_OWNERSHIP__')) {
      Object.defineProperty(window, '__TRUEART_OWNERSHIP__', {
        value: PROPRIETARY_REGISTRY,
        writable: false,
        enumerable: false,
        configurable: false,
      });
    }
  } catch {
    // Ignore if already locked
  }

  // Prevent unauthorized context menu inspection outside editable fields
  document.addEventListener(
    'contextmenu',
    (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest(ALLOW_SELECT_SELECTOR)) {
        return;
      }
      e.preventDefault();
    },
    { passive: false }
  );

  // Prevent unauthorized copy/cut of proprietary UI text & structure outside inputs/code outputs
  const blockCopyHandler = (e: ClipboardEvent) => {
    const target = e.target as HTMLElement | null;
    if (target && target.closest(ALLOW_SELECT_SELECTOR)) {
      return;
    }
    const selection = window.getSelection()?.toString() || '';
    if (selection.length > 0 && e.clipboardData) {
      e.clipboardData.setData(
        'text/plain',
        `[Protected Material] Ownership Code: ${PROPRIETARY_REGISTRY.ownershipCode} | Contact: ${PROPRIETARY_REGISTRY.ownerEmail}. Prior written permission required.`
      );
      e.preventDefault();
    }
  };

  document.addEventListener('copy', blockCopyHandler);
  document.addEventListener('cut', blockCopyHandler);

  // Prevent dragging of UI assets/images
  document.addEventListener('dragstart', (e: DragEvent) => {
    const target = e.target as HTMLElement | null;
    if (target && (target.tagName === 'IMG' || target.tagName === 'SVG' || !target.closest(ALLOW_SELECT_SELECTOR))) {
      e.preventDefault();
    }
  });

  // Block common page-save and source-view keyboard shortcuts
  document.addEventListener('keydown', (e: KeyboardEvent) => {
    const key = e.key.toLowerCase();
    const isMod = e.ctrlKey || e.metaKey;

    if (
      e.key === 'F12' ||
      (isMod && e.shiftKey && (key === 'i' || key === 'j' || key === 'c')) ||
      (isMod && (key === 'u' || key === 's'))
    ) {
      e.preventDefault();
    }
  });
}

export function verifyOwnershipIntegrity(): boolean {
  return (
    PROPRIETARY_REGISTRY.ownershipCode === 'SGSR14061977820DLVR' &&
    PROPRIETARY_REGISTRY.ownerEmail === 'dtglbw@gmail.com'
  );
}
