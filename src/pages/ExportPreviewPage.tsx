import { useCV } from '@/context/CVContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Download, ArrowLeft, Printer } from 'lucide-react';
import { toast } from 'sonner';
import { useState, useEffect, useRef } from 'react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { pdf, PDFDownloadLink } from '@react-pdf/renderer';
import CVDocument from '@/components/CVDocument';

const ExportPreviewPage = () => {
  const { cvData } = useCV();
  const navigate = useNavigate();
  const location = useLocation();
  const [previewFormat, setPreviewFormat] = useState<'json' | 'pdf'>('pdf');
  const [pdfBlobUrl, setPdfBlobUrl] = useState<string | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Get the referrer path from location state, default to /local-profile
  const fromPath = (location.state as { from?: string })?.from || '/local-profile';

  useEffect(() => {
    let objectUrl: string | null = null;

    const generatePdfBlob = async () => {
      if (previewFormat === 'pdf' && cvData) {
        // Show loading state immediately
        setPdfBlobUrl(null);
        const blob = await pdf(<CVDocument cvData={cvData} />).toBlob();
        objectUrl = URL.createObjectURL(blob);
        setPdfBlobUrl(objectUrl);
      }
    };

    generatePdfBlob();

    // Cleanup function to revoke the object URL and prevent memory leaks
    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [previewFormat, cvData]);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleJsonDownload = () => {
    if (!cvData) return;
    const dataStr = JSON.stringify(cvData, null, 2);
    const dataUri = `data:application/json;charset=utf-8,${encodeURIComponent(dataStr)}`;
    const exportFileDefaultName = `${cvData.general.username || 'profile'}-cv.json`;
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    toast.success('CV data exported successfully!');
  };

  const handlePdfDownload = () => {
    if (!pdfBlobUrl || !cvData) return;

    const link = document.createElement('a');
    link.href = pdfBlobUrl;
    link.download = `${cvData.general.username || 'profile'}-cv.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('PDF downloaded successfully!');
  };

  const handlePrint = () => {
    if (iframeRef.current) {
      iframeRef.current.contentWindow?.print();
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border sticky top-0 bg-background/80 backdrop-blur-sm z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center h-16">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => navigate(fromPath)}
          >
            <ArrowLeft size={18} className="mr-2" />
            Back to Profile
          </Button>
        </div>
      </header>
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="relative flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold">Export Preview</h1>
          <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-2">
            <ToggleGroup 
              type="single" 
              value={previewFormat} 
              onValueChange={(value) => { if (value) setPreviewFormat(value as 'json' | 'pdf')}} 
              defaultValue="pdf"
            >
              <ToggleGroupItem value="pdf">PDF</ToggleGroupItem>
              <ToggleGroupItem value="json">JSON</ToggleGroupItem>
            </ToggleGroup>
          </div>
          <div className="flex items-center gap-3">
            {isClient && cvData && (
              previewFormat === 'json' ? (
                <Button variant="default" size="sm" onClick={handleJsonDownload}>
                  <Download size={18} className="mr-2" />
                  Download JSON
                </Button>
              ) : (
                <>
                  <Button variant="ghost" size="sm" disabled={!pdfBlobUrl} onClick={handlePrint}>
                    <Printer size={18} className="" />
                  </Button>
                  <Button variant="default" size="sm" disabled={!pdfBlobUrl} onClick={handlePdfDownload}>
                    <Download size={18} className="mr-2" />
                    {pdfBlobUrl ? 'Download PDF' : 'Generating PDF...'}
                  </Button>
                </>
              )
            )}
          </div>
        </div>

        <div className="bg-muted/40 rounded-lg border overflow-hidden" style={{ height: 'calc(100vh - 200px)' }}>
          {isClient && cvData ? (
            previewFormat === 'json' ? (
              <pre className="text-sm whitespace-pre-wrap break-words p-4 h-full overflow-auto"><code>
                {JSON.stringify(cvData, null, 2)}
              </code></pre>
            ) : (
              <div className="h-full w-full">
                {pdfBlobUrl ? (
                  <iframe
                    ref={iframeRef}
                    src={`${pdfBlobUrl}#zoom=100&toolbar=0`}
                    className="h-full w-full border-0"
                    title="CV Preview"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <p>Generating PDF preview...</p>
                  </div>
                )}
              </div>
            )
          ) : (
            <div className="p-4">No data to display.</div>
          )}
        </div>
      </main>
    </div>
  );
};

export default ExportPreviewPage;
