// src/lib/pdf.ts

import { pdfjs } from 'react-pdf';

// This is the single source of truth for the PDF.js worker configuration.
// By setting it here once and exporting it, we ensure that all parts of the application
// that use pdfjs or react-pdf will use the correct, locally-hosted worker script.

pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

export { pdfjs };
