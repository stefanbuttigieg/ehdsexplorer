import { useState, useCallback, useEffect, useRef } from "react";
import { useNavigate, Link } from "@/lib/router-compat";
import {
  ArrowLeft,
  Upload,
  FileText,
  Languages,
  Loader2,
  AlertTriangle,
  Check,
  RotateCcw,
  FileWarning,
  Globe,
  Eye,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Layout from "@/components/Layout";
import { useAuth } from "@/hooks/useAuth";
import { useLanguages } from "@/hooks/useLanguages";
import { useTranslationImport } from "@/hooks/useTranslationImport";
import { TranslationDiffPreview } from "@/components/admin/TranslationDiffPreview";
import { BatchEurLexImporter } from "@/components/admin/BatchEurLexImporter";
import { EurLexImporter } from "@/components/admin/EurLexImporter";
import { ExtractionPreviewViewer } from "@/components/admin/ExtractionPreviewViewer";
import { TranslationImportLogs } from "@/components/admin/TranslationImportLogs";
import type { StructureAnalysis, ParsedContent } from "@/hooks/useAdaptiveParser";
// PDF.js types
type PDFDocumentProxy = Awaited<ReturnType<(typeof import("pdfjs-dist"))["getDocument"]>["promise"]>;

// Language code to name mapping
const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  de: "German",
  fr: "French",
  es: "Spanish",
  it: "Italian",
  pt: "Portuguese",
  nl: "Dutch",
  pl: "Polish",
  cs: "Czech",
  sk: "Slovak",
  hu: "Hungarian",
  ro: "Romanian",
  bg: "Bulgarian",
  el: "Greek",
  sv: "Swedish",
  da: "Danish",
  fi: "Finnish",
  et: "Estonian",
  lv: "Latvian",
  lt: "Lithuanian",
  sl: "Slovenian",
  hr: "Croatian",
  mt: "Maltese",
  ga: "Irish",
};

const AdminTranslationImportPage = () => {
  const { user, loading, isEditor } = useAuth();
  const navigate = useNavigate();
  const { data: languages } = useLanguages();

  const {
    isParsing,
    isImporting,
    parsedContent,
    validation,
    englishSource,
    structureAnalysis: hookAnalysis,
    parseDocument,
    importTranslations,
    loadEnglishSource,
    reset,
    setParsedContent,
    setStructureAnalysis: setHookAnalysis,
  } = useTranslationImport();

  // Handle reparse from ExtractionPreviewViewer
  const handleReparse = useCallback(
    (content: ParsedContent, analysis: StructureAnalysis) => {
      setParsedContent(content);
      setHookAnalysis(analysis);
      setStructureAnalysis(analysis);
    },
    [setParsedContent, setHookAnalysis],
  );

  const [selectedLanguage, setSelectedLanguage] = useState<string>("");
  const [selectedArticles, setSelectedArticles] = useState<number[]>([]);
  const [selectedRecitals, setSelectedRecitals] = useState<number[]>([]);
  const [selectedDefinitions, setSelectedDefinitions] = useState<number[]>([]);
  const [selectedAnnexes, setSelectedAnnexes] = useState<number[]>([]);
  const [selectedFootnotes, setSelectedFootnotes] = useState<number[]>([]);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [parseProgress, setParseProgress] = useState(0);
  const [parseStatus, setParseStatus] = useState<"idle" | "extracting" | "parsing" | "done" | "error">("idle");
  const [parseError, setParseError] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState("");
  const [importMethod, setImportMethod] = useState<"upload" | "url" | "batch">("url");
  const [structureAnalysis, setStructureAnalysis] = useState<StructureAnalysis | null>(null);
  const [showExtractionPreview, setShowExtractionPreview] = useState(false);
  const [sourceUrl, setSourceUrl] = useState<string>("");
  const isMountedRef = useRef(true);

  // Track component mount state
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/admin/auth");
    } else if (!loading && user && !isEditor) {
      navigate("/");
    }
  }, [user, loading, isEditor, navigate]);

  // Load English source on mount
  useEffect(() => {
    if (user && isEditor) {
      loadEnglishSource();
    }
  }, [user, isEditor, loadEnglishSource]);

  // Auto-select all valid items when parsing completes
  useEffect(() => {
    if (parsedContent && validation) {
      // Select all articles that have a match in English source
      const validArticles = parsedContent.articles
        .filter((a) => !validation.duplicateArticles.includes(a.articleNumber))
        .map((a) => a.articleNumber);
      setSelectedArticles(validArticles);

      // Select all recitals that have a match in English source
      const validRecitals = parsedContent.recitals
        .filter((r) => !validation.duplicateRecitals.includes(r.recitalNumber))
        .map((r) => r.recitalNumber);
      setSelectedRecitals(validRecitals);

      // Select all annexes
      setSelectedAnnexes(parsedContent.annexes.map((a) => a.annexNumber));

      // Select all definitions
      setSelectedDefinitions(parsedContent.definitions.map((d) => d.definitionNumber));

      // Select all footnotes
      setSelectedFootnotes(parsedContent.footnotes.map((_, i) => i));

      // Auto-detect language if possible
      if (parsedContent.detectedLanguage && parsedContent.detectedLanguage !== "en") {
        setSelectedLanguage(parsedContent.detectedLanguage);
      }
    }
  }, [parsedContent, validation]);

  const handleFileUpload = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;

      setUploadedFile(file);
      setParseProgress(0);
      setParseStatus("extracting");
      setParseError(null);
      setExtractedText("");

      // For PDFs, we need to use the document parser
      if (file.type === "application/pdf") {
        try {
          setParseProgress(5);

          // Dynamically import pdfjs-dist
          const pdfjsLib = await import("pdfjs-dist");

          // Set worker source
          pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
            "pdfjs-dist/build/pdf.worker.min.mjs",
            import.meta.url,
          ).toString();

          const arrayBuffer = await file.arrayBuffer();
          const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

          let fullText = "";
          const totalPages = pdf.numPages;

          for (let i = 1; i <= totalPages; i++) {
            if (!isMountedRef.current) return;
            setParseProgress(Math.round((i / totalPages) * 50));
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map((item: any) => item.str).join(" ");
            fullText += pageText + "\n\n";
          }

          if (!isMountedRef.current) return;
          setExtractedText(fullText);
          setParseProgress(60);
          setParseStatus("parsing");
          await parseDocument(fullText);
          if (!isMountedRef.current) return;
          setParseProgress(100);
          setParseStatus("done");
        } catch (error) {
          console.error("Failed to parse PDF:", error);
          if (!isMountedRef.current) return;
          setParseProgress(0);
          setParseStatus("error");
          setParseError(error instanceof Error ? error.message : "Failed to extract text from PDF");
          setExtractedText("");
        }
        return;
      }

      // For text files, read directly
      try {
        setParseStatus("extracting");
        setParseProgress(30);
        const text = await file.text();
        setExtractedText(text);
        setParseProgress(60);
        setParseStatus("parsing");
        await parseDocument(text);
        if (!isMountedRef.current) return;
        setParseProgress(100);
        setParseStatus("done");
      } catch (error) {
        console.error("Failed to read file:", error);
        if (!isMountedRef.current) return;
        setParseProgress(0);
        setParseStatus("error");
        setParseError(error instanceof Error ? error.message : "Failed to read file");
      }
    },
    [parseDocument],
  );

  const handleTextPaste = useCallback(
    async (text: string) => {
      if (!text.trim()) return;
      setExtractedText(text);
      await parseDocument(text);
    },
    [parseDocument],
  );

  const handleEurLexContent = useCallback(
    async (content: string, url: string) => {
      setSourceUrl(url);
      setExtractedText(content);
      setParseStatus("parsing");
      setParseProgress(70);

      await parseDocument(content);

      if (isMountedRef.current) {
        setParseProgress(100);
        setParseStatus("done");
      }
    },
    [parseDocument],
  );

  const handleImport = useCallback(async () => {
    if (!selectedLanguage) {
      alert("Please select a target language");
      return;
    }

    const success = await importTranslations(
      selectedLanguage,
      selectedArticles,
      selectedRecitals,
      selectedDefinitions,
      selectedAnnexes,
      selectedFootnotes,
    );
    if (success) {
      navigate("/admin/translations");
    }
  }, [
    selectedLanguage,
    selectedArticles,
    selectedRecitals,
    selectedDefinitions,
    selectedAnnexes,
    selectedFootnotes,
    importTranslations,
    navigate,
  ]);

  const handleReset = useCallback(() => {
    reset();
    setUploadedFile(null);
    setSelectedArticles([]);
    setSelectedRecitals([]);
    setSelectedDefinitions([]);
    setSelectedAnnexes([]);
    setSelectedAnnexes([]);
    setSelectedFootnotes([]);
    setParseProgress(0);
    setParseStatus("idle");
    setParseError(null);
    setExtractedText("");
    setStructureAnalysis(null);
    setShowExtractionPreview(false);
  }, [reset]);

  const handleArticleSelect = useCallback((articleNumber: number, selected: boolean) => {
    setSelectedArticles((prev) => (selected ? [...prev, articleNumber] : prev.filter((n) => n !== articleNumber)));
  }, []);

  const handleRecitalSelect = useCallback((recitalNumber: number, selected: boolean) => {
    setSelectedRecitals((prev) => (selected ? [...prev, recitalNumber] : prev.filter((n) => n !== recitalNumber)));
  }, []);

  const handleSelectAllArticles = useCallback(
    (selected: boolean) => {
      if (selected && parsedContent) {
        setSelectedArticles(parsedContent.articles.map((a) => a.articleNumber));
      } else {
        setSelectedArticles([]);
      }
    },
    [parsedContent],
  );

  const handleSelectAllRecitals = useCallback(
    (selected: boolean) => {
      if (selected && parsedContent) {
        setSelectedRecitals(parsedContent.recitals.map((r) => r.recitalNumber));
      } else {
        setSelectedRecitals([]);
      }
    },
    [parsedContent],
  );

  const handleAnnexSelect = useCallback((annexNumber: number, selected: boolean) => {
    setSelectedAnnexes((prev) => (selected ? [...prev, annexNumber] : prev.filter((n) => n !== annexNumber)));
  }, []);

  const handleDefinitionSelect = useCallback((definitionNumber: number, selected: boolean) => {
    setSelectedDefinitions((prev) => (selected ? [...prev, definitionNumber] : prev.filter((n) => n !== definitionNumber)));
  }, []);

  const handleFootnoteSelect = useCallback((footnoteIndex: number, selected: boolean) => {
    setSelectedFootnotes((prev) => (selected ? [...prev, footnoteIndex] : prev.filter((n) => n !== footnoteIndex)));
  }, []);

  const handleSelectAllAnnexes = useCallback(
    (selected: boolean) => {
      if (selected && parsedContent) {
        setSelectedAnnexes(parsedContent.annexes.map((a) => a.annexNumber));
      } else {
        setSelectedAnnexes([]);
      }
    },
    [parsedContent],
  );

  const handleSelectAllDefinitions = useCallback(
    (selected: boolean) => {
      if (selected && parsedContent) {
        setSelectedDefinitions(parsedContent.definitions.map((d) => d.definitionNumber));
      } else {
        setSelectedDefinitions([]);
      }
    },
    [parsedContent],
  );

  const handleSelectAllFootnotes = useCallback(
    (selected: boolean) => {
      if (selected && parsedContent) {
        setSelectedFootnotes(parsedContent.footnotes.map((_, i) => i));
      } else {
        setSelectedFootnotes([]);
      }
    },
    [parsedContent],
  );

  // Get available languages
  const availableLanguages = languages || [];

  if (loading || !user || !isEditor) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto p-3 sm:p-4 md:p-6 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 mb-6">
          <Link to="/admin/translations">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="flex-1">
             <h1 className="text-lg sm:text-2xl md:text-3xl font-bold font-serif flex items-center gap-2">
               <Upload className="h-5 w-5 sm:h-6 sm:w-6 md:h-8 md:w-8 text-primary" />
              Translation Import
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              Parse translated regulation PDFs and import content with validation
            </p>
          </div>
           {parsedContent && (
            <div className="flex gap-2 flex-wrap">
              <Button
                variant={showExtractionPreview ? "default" : "outline"}
                size="sm"
                onClick={() => setShowExtractionPreview(!showExtractionPreview)}
              >
                <Eye className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">{showExtractionPreview ? "Hide" : "Show"} Preview</span>
                <span className="sm:hidden">Preview</span>
              </Button>
              <Button variant="outline" size="sm" onClick={handleReset}>
                <RotateCcw className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Start Over</span>
                <span className="sm:hidden">Reset</span>
              </Button>
            </div>
          )}
        </div>

        {/* Source Data Status */}
        <Card className="mb-6">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <FileText className="h-5 w-5" />
              English Source Data
            </CardTitle>
          </CardHeader>
          <CardContent>
            {englishSource ? (
              <div className="flex gap-4 text-sm">
                <Badge variant="secondary" className="gap-1">
                  <Check className="h-3 w-3" />
                  {englishSource.articles.length} Articles
                </Badge>
                <Badge variant="secondary" className="gap-1">
                  <Check className="h-3 w-3" />
                  {englishSource.recitals.length} Recitals
                </Badge>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading English source data...
              </div>
            )}
          </CardContent>
        </Card>

        {!parsedContent ? (
          /* Import Method Selection */
          <div className="space-y-6">
             <Tabs value={importMethod} onValueChange={(v) => setImportMethod(v as "upload" | "url" | "batch")}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="url" className="gap-1 sm:gap-2 text-xs sm:text-sm px-1 sm:px-3">
                  <Globe className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  <span className="hidden sm:inline">EUR-Lex URL</span>
                  <span className="sm:hidden">URL</span>
                </TabsTrigger>
                <TabsTrigger value="batch" className="gap-1 sm:gap-2 text-xs sm:text-sm px-1 sm:px-3">
                  <Languages className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  <span className="hidden sm:inline">Batch All</span>
                  <span className="sm:hidden">Batch</span>
                </TabsTrigger>
                <TabsTrigger value="upload" className="gap-1 sm:gap-2 text-xs sm:text-sm px-1 sm:px-3">
                  <Upload className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  <span className="hidden sm:inline">Upload PDF/Text</span>
                  <span className="sm:hidden">Upload</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="url" className="mt-4">
                <EurLexImporter onContentFetched={handleEurLexContent} />
              </TabsContent>

              <TabsContent value="batch" className="mt-4 space-y-4">
                <BatchEurLexImporter />
                <TranslationImportLogs />
              </TabsContent>

              <TabsContent value="upload" className="mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Languages className="h-5 w-5" />
                      Upload Translated Document
                    </CardTitle>
                    <CardDescription>
                      Upload a PDF or paste text content from a translated version of the EHDS Regulation or an Implementing Act
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* File Upload */}
                    <div className="border-2 border-dashed rounded-lg p-4 sm:p-8 text-center">
                      <input
                        type="file"
                        accept=".pdf,.txt,.md"
                        onChange={handleFileUpload}
                        className="hidden"
                        id="file-upload"
                        disabled={isParsing}
                      />
                      <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center gap-2">
                        <Upload className="h-12 w-12 text-muted-foreground" />
                        <p className="font-medium">Click to upload or drag and drop</p>
                        <p className="text-sm text-muted-foreground">PDF, TXT, or Markdown files</p>
                      </label>
                    </div>

                    {uploadedFile && uploadedFile.type === "application/pdf" && (
                      <Alert variant={parseStatus === "error" ? "destructive" : "default"}>
                        {parseStatus === "error" ? (
                          <FileWarning className="h-4 w-4" />
                        ) : (
                          <AlertTriangle className="h-4 w-4" />
                        )}
                        <AlertTitle>PDF Uploaded: {uploadedFile.name}</AlertTitle>
                        <AlertDescription>
                          {parseStatus === "extracting" && "Extracting text from PDF pages..."}
                          {parseStatus === "parsing" && "Analyzing structure and detecting articles/recitals..."}
                          {parseStatus === "done" && "PDF parsed successfully! Review the results below."}
                          {parseStatus === "error" &&
                            (parseError || "Failed to parse PDF. Please paste the text manually below.")}
                          {parseStatus === "idle" &&
                            "PDF will be automatically parsed. If results are incorrect, paste the text manually below."}
                        </AlertDescription>
                      </Alert>
                    )}

                    {(parseStatus === "extracting" || parseStatus === "parsing") && (
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <Loader2 className="h-5 w-5 animate-spin text-primary" />
                          <div className="flex-1">
                            <div className="flex justify-between text-sm mb-1">
                              <span className="font-medium">
                                {parseStatus === "extracting" ? "Extracting text..." : "Parsing content..."}
                              </span>
                              <span className="text-muted-foreground">{parseProgress}%</span>
                            </div>
                            <Progress value={parseProgress} className="h-2" />
                          </div>
                        </div>
                        <p className="text-sm text-center text-muted-foreground">
                          {parseStatus === "extracting"
                            ? "Reading PDF pages and extracting text content..."
                            : "Detecting articles, recitals, and chapter boundaries..."}
                        </p>
                      </div>
                    )}

                    {/* Text Paste Area */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium">
                        {extractedText ? "Extracted text (edit if needed):" : "Or paste text content directly:"}
                      </label>
                      <textarea
                        className="w-full h-64 p-4 border rounded-md font-mono text-sm resize-none focus:outline-hidden focus:ring-2 focus:ring-ring"
                        placeholder="Paste the full text content of the translated regulation here...&#10;&#10;The parser will detect:&#10;- Article markers (Article 1, Artikel 1, Artículo 1, etc.)&#10;- Recital markers ((1), (2), etc.)&#10;- Chapter boundaries (CHAPTER I, KAPITEL I, etc.)"
                        value={extractedText}
                        onChange={(e) => setExtractedText(e.target.value)}
                        onPaste={(e) => {
                          const text = e.clipboardData.getData("text");
                          if (text.length > 1000) {
                            e.preventDefault();
                            handleTextPaste(text);
                          }
                        }}
                        disabled={isParsing}
                      />
                      <Button
                        variant="secondary"
                        className="w-full"
                        disabled={isParsing || !extractedText.trim()}
                        onClick={() => {
                          if (extractedText.trim()) {
                            handleTextPaste(extractedText);
                          }
                        }}
                      >
                        {isParsing ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Parsing...
                          </>
                        ) : (
                          "Parse Content"
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        ) : (
          /* Preview and Import Section */
          <div className="space-y-6">
            {/* Extraction Preview Viewer */}
            {showExtractionPreview && extractedText && (hookAnalysis || structureAnalysis) && (
              <ExtractionPreviewViewer
                sourceText={extractedText}
                parsedContent={parsedContent}
                analysis={(hookAnalysis || structureAnalysis)!}
                onReparse={handleReparse}
              />
            )}
            {/* Language Selection */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Target Language</CardTitle>
                <CardDescription>
                  Select the language for these translations
                  {parsedContent.detectedLanguage !== "unknown" && (
                    <span className="ml-2">
                      (Detected:{" "}
                      <Badge variant="outline">
                        {LANGUAGE_NAMES[parsedContent.detectedLanguage] || parsedContent.detectedLanguage}
                      </Badge>
                      )
                    </span>
                  )}
                </CardDescription>
              </CardHeader>
              <CardContent>
                 <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>

                  <SelectTrigger className="w-full sm:w-64">
                    <SelectValue placeholder="Select language" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableLanguages.map((lang) => (
                      <SelectItem key={lang.code} value={lang.code}>
                        {lang.native_name} ({lang.code.toUpperCase()})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>

            {/* Diff Preview */}
            {englishSource && validation && (
              <TranslationDiffPreview
                parsedArticles={parsedContent.articles}
                parsedRecitals={parsedContent.recitals}
                parsedDefinitions={parsedContent.definitions}
                parsedAnnexes={parsedContent.annexes}
                parsedFootnotes={parsedContent.footnotes}
                englishSource={englishSource}
                validation={validation}
                selectedArticles={selectedArticles}
                selectedRecitals={selectedRecitals}
                selectedDefinitions={selectedDefinitions}
                selectedAnnexes={selectedAnnexes}
                selectedFootnotes={selectedFootnotes}
                onArticleSelect={handleArticleSelect}
                onRecitalSelect={handleRecitalSelect}
                onDefinitionSelect={handleDefinitionSelect}
                onAnnexSelect={handleAnnexSelect}
                onFootnoteSelect={handleFootnoteSelect}
                onSelectAllArticles={handleSelectAllArticles}
                onSelectAllRecitals={handleSelectAllRecitals}
                onSelectAllDefinitions={handleSelectAllDefinitions}
                onSelectAllAnnexes={handleSelectAllAnnexes}
                onSelectAllFootnotes={handleSelectAllFootnotes}
              />
            )}

            {/* Import Button */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="text-sm text-muted-foreground">
                    Ready to import:
                    {selectedArticles.length > 0 && (
                      <Badge variant="secondary" className="ml-2">
                        {selectedArticles.length} articles
                      </Badge>
                    )}
                    {selectedRecitals.length > 0 && (
                      <Badge variant="secondary" className="ml-2">
                        {selectedRecitals.length} recitals
                      </Badge>
                    )}
                    {selectedDefinitions.length > 0 && (
                      <Badge variant="secondary" className="ml-2">
                        {selectedDefinitions.length} definitions
                      </Badge>
                    )}
                    {selectedAnnexes.length > 0 && (
                      <Badge variant="secondary" className="ml-2">
                        {selectedAnnexes.length} annexes
                      </Badge>
                    )}
                    {selectedFootnotes.length > 0 && (
                      <Badge variant="secondary" className="ml-2">
                        {selectedFootnotes.length} footnotes
                      </Badge>
                    )}
                    {selectedLanguage && (
                      <>
                        {" "}
                        to <Badge className="ml-1">{LANGUAGE_NAMES[selectedLanguage] || selectedLanguage}</Badge>
                      </>
                    )}
                  </div>
                  <Button
                    size="lg"
                    onClick={handleImport}
                    disabled={
                      isImporting ||
                      !selectedLanguage ||
                      (selectedArticles.length === 0 &&
                        selectedRecitals.length === 0 &&
                        selectedDefinitions.length === 0 &&
                        selectedAnnexes.length === 0 &&
                        selectedFootnotes.length === 0)
                    }
                  >
                    {isImporting ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Importing...
                      </>
                    ) : (
                      <>
                        <Check className="h-4 w-4 mr-2" />
                        Import Translations
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default AdminTranslationImportPage;
