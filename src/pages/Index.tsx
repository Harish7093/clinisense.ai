import { useState } from "react";
import { Scan, Activity, FileText, MessageCircle } from "lucide-react";
import XRayUploader from "@/components/XRayUploader";
import ReportDisplay from "@/components/ReportDisplay";
import ReportChat from "@/components/ReportChat";
import PDFDownload from "@/components/PDFDownload";
import { XRayReport } from "@/types/report";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const Index = () => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [report, setReport] = useState<XRayReport | null>(null);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const { toast } = useToast();

  const handleImageAnalysis = async (imageBase64: string) => {
    setIsAnalyzing(true);
    setUploadedImage(imageBase64);

    try {
      const { data, error } = await supabase.functions.invoke("analyze-xray", {
        body: { imageBase64 },
      });

      if (error) throw error;

      if (data.error) {
        throw new Error(data.error);
      }

      setReport(data.report);
      toast({
        title: "Analysis Complete",
        description: "Your X-ray has been analyzed successfully.",
      });
    } catch (error) {
      console.error("Analysis error:", error);
      toast({
        title: "Analysis Failed",
        description: error instanceof Error ? error.message : "Failed to analyze the X-ray. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setReport(null);
    setUploadedImage(null);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Header */}
      <header className="relative overflow-hidden border-b border-border">
        <div 
          className="absolute inset-0 opacity-50"
          style={{ background: "var(--gradient-hero)" }}
        />
        <div className="relative container mx-auto px-4 py-12 md:py-16">
          <div className="flex flex-col items-center text-center">
            {/* <div className="mb-6 p-4 rounded-2xl bg-primary/10 border border-primary/20">
              <Scan className="w-10 h-10 text-primary" />
            </div> */}
            <h1 className="text-4xl md:text-5xl font-display font-bold text-foreground mb-4">
              CliniSense <span className="gradient-text">.Ai</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl">
              Upload your X-ray image and receive an instant, detailed diagnostic report powered by advanced AI. 
              Get insights, recommendations, and ask questions about your results.
            </p>
          </div>

          {/* Features */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {[
              { icon: Scan, title: "Instant Analysis", desc: "AI-powered diagnosis in seconds" },
              { icon: FileText, title: "Detailed Reports", desc: "Comprehensive findings & recommendations" },
              { icon: MessageCircle, title: "Interactive Chat", desc: "Ask questions about your report" },
            ].map((feature, index) => (
              <div 
                key={index}
                className="flex items-center gap-4 p-4 rounded-xl bg-card/50 border border-border/50 hover-lift"
              >
                <div className="p-3 rounded-lg bg-primary/10">
                  <feature.icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        {!report ? (
          <XRayUploader onImageSelect={handleImageAnalysis} isAnalyzing={isAnalyzing} />
        ) : (
          <div className="animate-fade-in">
            {/* Actions Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
              <button
                onClick={handleReset}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                ← Upload another X-ray
              </button>
              <PDFDownload report={report} image={uploadedImage ?? undefined} />
            </div>

            {/* Tabs for Report and Chat */}
            <Tabs defaultValue="report" className="w-full">
              <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-8">
                <TabsTrigger value="report" className="gap-2">
                  <Activity className="w-4 h-4" />
                  Report
                </TabsTrigger>
                <TabsTrigger value="chat" className="gap-2">
                  <MessageCircle className="w-4 h-4" />
                  Ask Questions
                </TabsTrigger>
              </TabsList>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* X-ray Preview */}
                <div className="lg:col-span-1">
                  <div className="sticky top-8">
                    <div className="glass-card rounded-xl overflow-hidden">
                      <div className="p-4 border-b border-border bg-muted/30">
                        <h3 className="font-semibold text-foreground">Uploaded X-ray</h3>
                      </div>
                      {uploadedImage && (
                        <img
                          src={uploadedImage}
                          alt="Analyzed X-ray"
                          className="w-full aspect-square object-contain bg-muted/30"
                        />
                      )}
                    </div>
                  </div>
                </div>

                {/* Report/Chat Content */}
                <div className="lg:col-span-2">
                  <TabsContent value="report" className="mt-0">
                    <ReportDisplay report={report} />
                  </TabsContent>
                  <TabsContent value="chat" className="mt-0">
                    <ReportChat report={report} />
                  </TabsContent>
                </div>
              </div>
            </Tabs>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-8 mt-12">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm text-muted-foreground">
            This AI-powered analysis is for educational purposes only and should not replace professional medical diagnosis.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
