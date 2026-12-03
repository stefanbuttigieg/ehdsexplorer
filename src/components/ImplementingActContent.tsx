import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Search, FileText, BookOpen, ChevronsUpDown, ChevronsDownUp } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useImplementingActRecitals,
  useImplementingActSections,
  useImplementingActArticles,
  groupArticlesBySection,
} from "@/hooks/useImplementingActContent";
import { AnnotatedContent } from "@/components/AnnotatedContent";
import { useFootnotesByIAArticle, useFootnotesByIARecital } from "@/hooks/useFootnotes";
import ContentWithFootnotes from "@/components/ContentWithFootnotes";
import FootnotesSection from "@/components/FootnotesSection";
import RichLegalContent from "@/components/RichLegalContent";
import { hasRichLegalContent } from "@/lib/rich-legal-content";

/** Inline wrapper: fetches & renders footnotes for a single IA article */
function IAArticleFootnotes({ articleId, content }: { articleId: string; content: string }) {
  const { data: footnotes = [] } = useFootnotesByIAArticle(articleId);
  if (hasRichLegalContent(content)) {
    return (
      <div className="space-y-4">
        <RichLegalContent content={content} />
        {footnotes.length > 0 && <FootnotesSection footnotes={footnotes} />}
      </div>
    );
  }
  if (footnotes.length === 0) return <div className="whitespace-pre-wrap legal-text">{content}</div>;
  return (
    <div className="space-y-4">
      <ContentWithFootnotes content={content} footnotes={footnotes} className="legal-text" />
      <FootnotesSection footnotes={footnotes} />
    </div>
  );
}

/** Inline wrapper: fetches & renders footnotes for a single IA recital */
function IARecitalFootnotes({ recitalId, content }: { recitalId: string; content: string }) {
  const { data: footnotes = [] } = useFootnotesByIARecital(recitalId);
  if (hasRichLegalContent(content)) {
    return (
      <div className="space-y-4">
        <RichLegalContent content={content} />
        {footnotes.length > 0 && <FootnotesSection footnotes={footnotes} />}
      </div>
    );
  }
  if (footnotes.length === 0) return <div className="whitespace-pre-wrap legal-text">{content}</div>;
  return (
    <div className="space-y-4">
      <ContentWithFootnotes content={content} footnotes={footnotes} className="legal-text" />
      <FootnotesSection footnotes={footnotes} />
    </div>
  );
}

interface ImplementingActContentProps {
  implementingActId: string;
}

const ImplementingActContent = ({ implementingActId }: ImplementingActContentProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedArticles, setExpandedArticles] = useState<string[]>([]);
  const { data: recitals = [], isLoading: loadingRecitals } = useImplementingActRecitals(implementingActId);
  const { data: sections = [], isLoading: loadingSections } = useImplementingActSections(implementingActId);
  const { data: articles = [], isLoading: loadingArticles } = useImplementingActArticles(implementingActId);

  const isLoading = loadingRecitals || loadingSections || loadingArticles;

  // Filter content based on search
  const filteredRecitals = useMemo(() => {
    if (!searchQuery) return recitals;
    const query = searchQuery.toLowerCase();
    return recitals.filter(
      (r) =>
        r.content.toLowerCase().includes(query) ||
        r.recital_number.toString().includes(query)
    );
  }, [recitals, searchQuery]);

  const filteredArticles = useMemo(() => {
    if (!searchQuery) return articles;
    const query = searchQuery.toLowerCase();
    return articles.filter(
      (a) =>
        a.title.toLowerCase().includes(query) ||
        a.content.toLowerCase().includes(query) ||
        a.article_number.toString().includes(query)
    );
  }, [articles, searchQuery]);

  const { ungroupedArticles, sectionGroups } = useMemo(
    () => groupArticlesBySection(filteredArticles, sections),
    [filteredArticles, sections]
  );

  const allArticleIds = useMemo(() => 
    filteredArticles.map(a => a.id),
    [filteredArticles]
  );

  const handleExpandAll = () => {
    setExpandedArticles(allArticleIds);
  };

  const handleCollapseAll = () => {
    setExpandedArticles([]);
  };

  const isAllExpanded = expandedArticles.length === allArticleIds.length && allArticleIds.length > 0;

  const hasContent = recitals.length > 0 || articles.length > 0;

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-10 w-full mb-4" />
          <Skeleton className="h-64 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!hasContent) {
    return (
      <Card>
        <CardContent className="p-6 text-center text-muted-foreground">
          <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
          <p>No articles or recitals have been added for this implementing act yet.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="p-4 sm:p-6">
        <div className="flex items-center justify-between gap-2 sm:gap-4 flex-wrap">
          <CardTitle className="text-lg">Act Content</CardTitle>
          <Badge variant="outline" className="text-xs">
            {articles.length} Articles · {recitals.length} Recitals
          </Badge>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search articles and recitals..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0">
        <Tabs defaultValue="articles">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="articles" className="gap-1.5 sm:gap-2 text-xs sm:text-sm px-1.5">
              <FileText className="h-4 w-4 shrink-0" />
              Articles ({filteredArticles.length})
            </TabsTrigger>
            <TabsTrigger value="recitals" className="gap-1.5 sm:gap-2 text-xs sm:text-sm px-1.5">
              <BookOpen className="h-4 w-4 shrink-0" />
              Recitals ({filteredRecitals.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="articles" className="mt-4">
            {filteredArticles.length > 0 && (
              <div className="flex justify-end gap-2 mb-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={isAllExpanded ? handleCollapseAll : handleExpandAll}
                  className="gap-2"
                >
                  {isAllExpanded ? (
                    <>
                      <ChevronsDownUp className="h-4 w-4" />
                      Collapse All
                    </>
                  ) : (
                    <>
                      <ChevronsUpDown className="h-4 w-4" />
                      Expand All
                    </>
                  )}
                </Button>
              </div>
            )}
            <ScrollArea className="h-[400px] sm:h-[500px] pr-2 sm:pr-4">
              {filteredArticles.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  {searchQuery ? "No articles match your search" : "No articles added yet"}
                </p>
              ) : (
                <div className="space-y-4">
                  {/* Articles with sections */}
                  {sectionGroups.map(({ section, articles: sectionArticles }) =>
                    sectionArticles.length > 0 ? (
                      <div key={section.id} className="space-y-2">
                        <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                          Section {section.section_number}: {section.title}
                        </h3>
                        <Accordion 
                          type="multiple" 
                          value={expandedArticles}
                          onValueChange={setExpandedArticles}
                          className="space-y-2"
                        >
                          {sectionArticles.map((article) => (
                            <AccordionItem
                              key={article.id}
                              value={article.id}
                              className="border rounded-lg"
                            >
                              <AccordionTrigger className="px-3 sm:px-4 hover:no-underline">
                                <div className="flex items-start sm:items-center gap-2 sm:gap-3 text-left min-w-0">
                                  <Badge variant="secondary" className="shrink-0 text-xs">
                                    Art. {article.article_number}
                                  </Badge>
                                  <span className="font-medium text-sm sm:text-base break-words">{article.title}</span>
                                </div>
                              </AccordionTrigger>
                              <AccordionContent className="px-3 sm:px-4 pb-4 overflow-x-auto">
                                <IAArticleFootnotes articleId={article.id} content={article.content} />
                              </AccordionContent>
                            </AccordionItem>
                          ))}
                        </Accordion>
                      </div>
                    ) : null
                  )}

                  {/* Ungrouped articles */}
                  {ungroupedArticles.length > 0 && (
                    <Accordion 
                      type="multiple" 
                      value={expandedArticles}
                      onValueChange={setExpandedArticles}
                      className="space-y-2"
                    >
                      {ungroupedArticles.map((article) => (
                        <AccordionItem
                          key={article.id}
                          value={article.id}
                          className="border rounded-lg"
                        >
                          <AccordionTrigger className="px-3 sm:px-4 hover:no-underline">
                            <div className="flex items-start sm:items-center gap-2 sm:gap-3 text-left min-w-0">
                              <Badge variant="secondary" className="shrink-0 text-xs">
                                Art. {article.article_number}
                              </Badge>
                              <span className="font-medium text-sm sm:text-base break-words">{article.title}</span>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent className="px-3 sm:px-4 pb-4 overflow-x-auto">
                            <IAArticleFootnotes articleId={article.id} content={article.content} />
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  )}
                </div>
              )}
            </ScrollArea>
          </TabsContent>

          <TabsContent value="recitals" className="mt-4">
            <ScrollArea className="h-[400px] sm:h-[500px] pr-2 sm:pr-4">
              {filteredRecitals.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  {searchQuery ? "No recitals match your search" : "No recitals added yet"}
                </p>
              ) : (
                <div className="space-y-4">
                  {filteredRecitals.map((recital) => (
                    <div
                      key={recital.id}
                      className="p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-start gap-2 sm:gap-3 min-w-0">
                        <Badge variant="outline" className="shrink-0 text-xs">
                          ({recital.recital_number})
                        </Badge>
                        <IARecitalFootnotes recitalId={recital.id} content={recital.content} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default ImplementingActContent;
