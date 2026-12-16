import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { ThemeProvider } from '@/themes/ThemeProvider';
import { LayoutProvider } from '@/layouts/LayoutProvider';
import { ToastProvider } from '@/components/feedback/Toast';
import { DialogProvider } from '@/plugins/overlays/DialogManager';
import { router } from '@/configuration/routes';
import { applyBuilder, readBuilder } from '@/themes/builder-settings';
import '@/styles/index.css';

// Theme builder extras (radius, font, density) before the first paint.
applyBuilder(readBuilder());

const container = document.getElementById('root');
if (!container) throw new Error('Root element #root not found.');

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
);
