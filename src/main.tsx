import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { ThemeProvider } from '@/themes/ThemeProvider';
import { LayoutProvider } from '@/layouts/LayoutProvider';
import { ToastProvider } from '@/components/feedback/Toast';
import { DialogProvider } from '@/plugins/overlays/DialogManager';
import { router } from '@/configuration/routes';
import { loadStoredLanguage } from '@/i18n';
import { startOffline } from '@/services/offline';
import { applyBuilder, readBuilder } from '@/themes/builder-settings';
import '@/styles/index.css';

// Theme builder extras (radius, font, density) before the first paint.
applyBuilder(readBuilder());
startOffline();

const container = document.getElementById('root');
if (!container) throw new Error('Root element #root not found.');

// The stored language loads first, so the page never flashes in English.
void loadStoredLanguage().then(() =>
  createRoot(container).render(
  <StrictMode>
    <ThemeProvider>
      <LayoutProvider>
        <ToastProvider>
          <DialogProvider>
            <RouterProvider router={router} />
          </DialogProvider>
        </ToastProvider>
      </LayoutProvider>
    </ThemeProvider>
  </StrictMode>,
  ),
);
