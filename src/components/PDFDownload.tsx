import { Download, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { XRayReport } from "@/types/report";
import { useToast } from "@/hooks/use-toast";

interface PDFDownloadProps {
  report: XRayReport;
  image?: string | null;
}

const PDFDownload = ({ report, image }: PDFDownloadProps) => {
  const { toast } = useToast();

  const generatePDFContent = (): string => {
    const date = new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>X-Ray Diagnostic Report</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      color: #1a1a2e;
      line-height: 1.6;
      padding: 40px;
      max-width: 800px;
      margin: 0 auto;
    }
    .header {
      border-bottom: 3px solid #0066cc;
      padding-bottom: 20px;
      margin-bottom: 30px;
    }
    .header h1 {
      color: #0066cc;
      font-size: 28px;
      margin-bottom: 5px;
    }
    .header p {
      color: #666;
      font-size: 14px;
    }
    .urgency-badge {
      display: inline-block;
      padding: 5px 15px;
      border-radius: 20px;
      font-weight: 600;
      font-size: 12px;
      text-transform: uppercase;
      margin-top: 10px;
    }
    .urgency-routine { background: #d4edda; color: #155724; }
    .urgency-soon { background: #fff3cd; color: #856404; }
    .urgency-urgent { background: #f8d7da; color: #721c24; }
    .section {
      margin-bottom: 25px;
      page-break-inside: avoid;
    }
    .section-title {
      color: #0066cc;
      font-size: 18px;
      border-bottom: 1px solid #e0e0e0;
      padding-bottom: 8px;
      margin-bottom: 15px;
    }
    .info-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 15px;
    }
    .info-item {
      background: #f8f9fa;
      padding: 12px;
      border-radius: 8px;
    }
    .info-label {
      font-size: 11px;
      color: #666;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .info-value {
      font-weight: 600;
      margin-top: 3px;
    }
    .finding {
      background: #f8f9fa;
      padding: 15px;
      border-radius: 8px;
      margin-bottom: 10px;
      border-left: 4px solid #0066cc;
    }
    .finding-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }
    .finding-area {
      font-weight: 600;
    }
    .significance {
      font-size: 11px;
      padding: 3px 10px;
      border-radius: 10px;
    }
    .significance-normal { background: #d4edda; color: #155724; }
    .significance-abnormal { background: #fff3cd; color: #856404; }
    .significance-attention { background: #f8d7da; color: #721c24; }
    .diagnosis-item {
      background: #f8f9fa;
      padding: 15px;
      border-radius: 8px;
      margin-bottom: 10px;
    }
    .diagnosis-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }
    .likelihood {
      font-size: 11px;
      padding: 3px 10px;
      border-radius: 10px;
      background: #e0e0e0;
    }
    .recommendation {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      margin-bottom: 10px;
    }
    .recommendation-number {
      width: 24px;
      height: 24px;
      background: #0066cc;
      color: white;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 600;
      flex-shrink: 0;
    }
    .disclaimer {
      background: #fff3cd;
      border: 1px solid #ffc107;
      padding: 15px;
      border-radius: 8px;
      font-size: 13px;
      color: #856404;
    }
    .footer {
      margin-top: 40px;
      padding-top: 20px;
      border-top: 1px solid #e0e0e0;
      text-align: center;
      color: #666;
      font-size: 12px;
    }
    @media print {
      body { padding: 20px; }
      .section { page-break-inside: avoid; }
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>X-Ray Diagnostic Report</h1>
    <p>AI-Powered Analysis Report • ${date}</p>
    <span class="urgency-badge urgency-${report.urgency}">Urgency: ${report.urgency}</span>
  </div>

  ${image ? `
  <div class="section">
    <h2 class="section-title">X-ray Image</h2>
    <div style="text-align:center;margin-top:12px;">
      <img src="${image}" alt="X-ray" style="max-width:100%;height:auto;border-radius:8px;border:1px solid #e0e0e0;" />
    </div>
  </div>
  ` : ''}

  <div class="section">
    <h2 class="section-title">Study Information</h2>
    <div class="info-grid">
      <div class="info-item">
        <div class="info-label">Study Type</div>
        <div class="info-value">${report.patientInfo.studyType}</div>
      </div>
      <div class="info-item">
        <div class="info-label">Body Part</div>
        <div class="info-value">${report.patientInfo.bodyPart}</div>
      </div>
      <div class="info-item">
        <div class="info-label">View</div>
        <div class="info-value">${report.patientInfo.view}</div>
      </div>
      <div class="info-item">
        <div class="info-label">Image Quality</div>
        <div class="info-value">${report.patientInfo.quality}</div>
      </div>
    </div>
  </div>

  <div class="section">
    <h2 class="section-title">Findings</h2>
    ${report.findings.map(finding => `
      <div class="finding">
        <div class="finding-header">
          <span class="finding-area">${finding.area}</span>
          <span class="significance significance-${finding.significance === 'requires attention' ? 'attention' : finding.significance}">${finding.significance}</span>
        </div>
        <p>${finding.observation}</p>
      </div>
    `).join('')}
  </div>

  <div class="section">
    <h2 class="section-title">Impression</h2>
    <p>${report.impression}</p>
  </div>

  ${report.differentialDiagnosis.length > 0 ? `
  <div class="section">
    <h2 class="section-title">Differential Diagnosis</h2>
    ${report.differentialDiagnosis.map(diagnosis => `
      <div class="diagnosis-item">
        <div class="diagnosis-header">
          <span class="finding-area">${diagnosis.condition}</span>
          <span class="likelihood">${diagnosis.likelihood} likelihood</span>
        </div>
        <p>${diagnosis.reasoning}</p>
      </div>
    `).join('')}
  </div>
  ` : ''}

  <div class="section">
    <h2 class="section-title">Recommendations</h2>
    ${report.recommendations.map((rec, i) => `
      <div class="recommendation">
        <span class="recommendation-number">${i + 1}</span>
        <p>${rec}</p>
      </div>
    `).join('')}
  </div>

  ${report.technicalNotes ? `
  <div class="section">
    <h2 class="section-title">Technical Notes</h2>
    <p>${report.technicalNotes}</p>
  </div>
  ` : ''}

  <div class="disclaimer">
    <strong>⚠️ Important Disclaimer:</strong> ${report.disclaimer}
  </div>

  <div class="footer">
    <p>Generated by AI X-Ray Analysis System</p>
    <p>This report is intended for educational and informational purposes only.</p>
  </div>
</body>
</html>
    `;
  };

  const handleDownload = () => {
    try {
      const htmlContent = generatePDFContent();
      const printWindow = window.open('', '_blank');
      
      if (printWindow) {
        printWindow.document.write(htmlContent);
        printWindow.document.close();

        // Wait for images (if any) to load before triggering print
        const imgs = printWindow.document.images;
        if (imgs && imgs.length > 0) {
          let loaded = 0;
          const check = () => {
            loaded += 1;
            if (loaded >= imgs.length) {
              printWindow.focus();
              printWindow.print();
            }
          };

          for (let i = 0; i < imgs.length; i++) {
            const img = imgs[i];
            if (img.complete) {
              check();
            } else {
              img.onload = check;
              img.onerror = check;
            }
          }
        } else {
          // No images to wait for
          printWindow.onload = () => {
            printWindow.focus();
            printWindow.print();
          };
        }

        toast({
          title: "Report Ready",
          description: "Use your browser's print dialog to save as PDF.",
        });
      } else {
        // Fallback: download as HTML
        const blob = new Blob([htmlContent], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `xray-report-${new Date().toISOString().split('T')[0]}.html`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        toast({
          title: "Report Downloaded",
          description: "Open the HTML file in a browser and print to PDF.",
        });
      }
    } catch (error) {
      console.error("PDF generation error:", error);
      toast({
        title: "Error",
        description: "Failed to generate report. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <Button
      onClick={handleDownload}
      variant="outline"
      className="gap-2"
    >
      <Download className="w-4 h-4" />
      Print / Download Report
    </Button>
  );
};

export default PDFDownload;
