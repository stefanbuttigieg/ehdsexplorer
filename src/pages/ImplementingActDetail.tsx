import { requireDefined } from "@/lib/require-defined";
import { SEOHead, BreadcrumbSchema } from "@/components/seo";
import { useParams, Link } from "@/lib/router-compat";
import { ExternalLink, Calendar, Bookmark, Globe, Clock, CalendarClock, CalendarX, CalendarCheck, Gavel, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useImplementingAct, statusLabels, themeLabels } from "@/hooks/useImplementingActs";
import { useArticles } from "@/hooks/useArticles";
import { useJointActionDeliverables, getDeliverablesByImplementingAct } from "@/hooks/useJointActionDeliverables";
import { usePublishedWorks, getPublishedWorksByImplementingAct } from "@/hooks/usePublishedWorks";
import { useImplementingActChanges, CHANGE_TYPES } from "@/hooks/useImplementingActChanges";
import Layout from "@/components/Layout";
import { useBookmarks } from "@/hooks/useBookmarks";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { differenceInDays, parse, isAfter, isBefore, format } from "date-fns";
import ImplementingActContent from "@/components/ImplementingActContent";
import { SubscribeAlertButton } from "@/components/SubscribeAlertButton";
import { CompareButton } from "@/components/CompareButton";
import LinkedInPostsSection from "@/components/LinkedInPostsSection";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import ImplementingActDataTables from "@/components/ImplementingActDataTables";
import ActFeedbackInsights from "@/components/ActFeedbackInsights";

const parseFeedbackDeadline = (deadline: string) => {
  const parts = deadline.split(" - ");
  if (parts.length !== 2) return null;
  
  const startDate = parse(requireDefined(parts[0]).trim(), "dd MMMM yyyy", new Date());
  const endDate = parse(requireDefined(parts[1]).trim(), "dd MMMM yyyy", new Date());
  
  return { startDate, endDate };
};

const getFeedbackStatus = (deadline: string) => {
  const dates = parseFeedbackDeadline(deadline);
  if (!dates) return null;
  
  const now = new Date();
  const { startDate, endDate } = dates;
  
  if (isBefore(now, startDate)) {
    const daysUntilStart = differenceInDays(startDate, now);
    return { status: 'upcoming', days: daysUntilStart, label: `Opens in ${daysUntilStart} day${daysUntilStart !== 1 ? 's' : ''}` };
  }
  
  if (isAfter(now, endDate)) {
    return { status: 'closed', days: 0, label: 'Feedback period closed' };
  }
  
  const daysRemaining = differenceInDays(endDate, now);
  return { status: 'active', days: daysRemaining, label: `${daysRemaining} day${daysRemaining !== 1 ? 's' : ''} remaining` };
};

const ImplementingActDetail = () => {
  const { id } = useParams();
  const { data: act, isLoading } = useImplementingAct(id || "");
  const { data: articles = [] } = useArticles();
  const { data: jointActionDeliverables = [] } = useJointActionDeliverables();
  const { data: publishedWorks = [] } = usePublishedWorks();
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const relatedDeliverables = act ? getDeliverablesByImplementingAct(jointActionDeliverables, act.id) : [];
  const relatedPublishedWorks = act ? getPublishedWorksByImplementingAct(publishedWorks, act.id) : [];
  const { data: feedbackChanges = [] } = useImplementingActChanges(act?.id ?? null);

  if (isLoading) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto p-6">
          <Skeleton className="h-8 w-48 mb-4" />
          <Skeleton className="h-12 w-full mb-8" />
          <Skeleton className="h-64 w-full" />
        </div>
      </Layout>
    );
  }

  if (!act) {
    return (
      <Layout>
        <div className="p-8 text-center">
          <h1 className="text-2xl font-bold">Act not found</h1>
          <Link to="/implementing-acts"><Button className="mt-4">Back to tracker</Button></Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <SEOHead title={`${act.articleReference}: ${act.title} – EHDS Implementing Act`} description={(act.description || act.title).slice(0,155)} url={`/implementing-acts/${act.id}`} />
      <BreadcrumbSchema items={[{name:"Home",url:"/"},{name:"Implementing Acts",url:"/implementing-acts"},{name:act.articleReference,url:`/implementing-acts/${act.id}`}]} />
      <div className="max-w-4xl mx-auto px-4 py-4 sm:p-6 animate-fade-in pb-20 md:pb-6">
        <Breadcrumbs items={[{ label: "Implementing Acts", href: "/implementing-acts" }, { label: act.articleReference }]} />

        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4 mb-6">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <Badge variant="outline" className="text-xs">{act.articleReference}</Badge>
              <Badge variant={act.type === 'delegated' ? 'secondary' : 'outline'} className="text-xs">{act.type} act</Badge>
              <span className={`status-badge status-${act.status} text-xs`}>{statusLabels[act.status]}</span>
              {/* With/Without Deadline Tag */}
              {act.feedbackDeadline ? (
                <Badge variant="outline" className="text-xs text-primary border-primary/50">
                  <CalendarClock className="h-3 w-3 mr-1" />
                  With Deadline
                </Badge>
              ) : (
                <Badge variant="outline" className="text-xs text-muted-foreground">
                  <CalendarX className="h-3 w-3 mr-1" />
                  No Deadline
                </Badge>
              )}
            </div>
            <h1 className="text-xl sm:text-3xl font-bold font-serif break-words">{act.title}</h1>
          </div>
          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap sm:shrink-0">
            {act.id === "art-78" && (
              <Button size="sm" asChild>
                <Link to="/tools/data-quality-label">Try the label simulator</Link>
              </Button>
            )}
            <CompareButton
              item={{
                id: act.id,
                type: "implementing-act",
                title: act.title,
              }}
            />
            <SubscribeAlertButton 
              implementingActId={act.id} 
              implementingActTitle={act.title} 
            />
            <Button
              variant={isBookmarked('act', act.id) ? "default" : "outline"}
              size="icon"
              onClick={() => toggleBookmark('act', act.id)}
            >
              <Bookmark className={isBookmarked('act', act.id) ? "fill-current" : ""} />
            </Button>
          </div>
        </div>

        <DisclaimerBanner placement={`implementing_act:${act.id}`} className="mb-6" />

        <Card className="mb-6">
          <CardContent className="p-4 sm:p-6">
            {/* Display all themes */}
            <div className="flex gap-2 mb-4 flex-wrap">
              {act.themes.map(t => (
                <Badge key={t} variant="secondary">
                  {themeLabels[t]}
                </Badge>
              ))}
            </div>
            <p className="legal-text">{act.description}</p>

            {act.deliverableLink && (
              <div className="mt-6 p-4 rounded-lg bg-primary/10 border border-primary/20">
                <div className="flex items-center gap-2 text-primary mb-1">
                  <Globe className="h-5 w-5" />
                  <span className="font-medium">Implementing Act</span>
                </div>
                <p className="text-sm text-muted-foreground mb-2">{act.deliverableName || act.title}</p>
                <a href={act.deliverableLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-primary hover:underline">
                  View on EUR-Lex <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            )}

            {(act.status === 'feedback' || act.status === 'feedback-closed') && act.feedbackDeadline && (() => {
              const feedbackStatus = getFeedbackStatus(act.feedbackDeadline);
              return (
                <div className="mt-6 p-3 sm:p-4 rounded-lg bg-accent border border-accent-foreground/20">
                  <div className="flex items-center justify-between gap-2 sm:gap-4 flex-wrap">
                    <div className="flex items-start gap-2 text-accent-foreground min-w-0">
                      <Calendar className="h-5 w-5 shrink-0 mt-0.5" />
                      <span className="font-medium text-sm sm:text-base break-words">Feedback period: {act.feedbackDeadline}</span>
                    </div>
                    {feedbackStatus && (
                      <Badge 
                        variant={feedbackStatus.status === 'active' ? 'default' : feedbackStatus.status === 'upcoming' ? 'secondary' : 'outline'}
                        className={feedbackStatus.status === 'active' ? 'bg-primary' : ''}
                      >
                        <Clock className="h-3 w-3 mr-1" />
                        {feedbackStatus.label}
                      </Badge>
                    )}
                  </div>
                  {(act.feedbackLink || act.officialLink) && (
                    <a href={act.feedbackLink || act.officialLink!} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-sm text-primary hover:underline">
                      Submit feedback <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                </div>
              );
            })()}
          </CardContent>
        </Card>

        {/* Key Dates */}
        {(act.adoptionDate || act.entryIntoForceDate || act.dateOfEffect) && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <CalendarCheck className="h-5 w-5 text-primary" />
                Key Dates
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {act.adoptionDate && (
                  <div className="p-3 rounded-lg bg-muted">
                    <p className="text-xs text-muted-foreground mb-1">Adoption Date</p>
                    <p className="font-medium">{format(new Date(act.adoptionDate), 'dd MMMM yyyy')}</p>
                  </div>
                )}
                {act.entryIntoForceDate && (
                  <div className="p-3 rounded-lg bg-muted">
                    <p className="text-xs text-muted-foreground mb-1">Entry into Force</p>
                    <p className="font-medium">{format(new Date(act.entryIntoForceDate), 'dd MMMM yyyy')}</p>
                  </div>
                )}
                {act.dateOfEffect && (
                  <div className="p-3 rounded-lg bg-muted">
                    <p className="text-xs text-muted-foreground mb-1">Date of Effect</p>
                    <p className="font-medium">{format(new Date(act.dateOfEffect), 'dd MMMM yyyy')}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Changes from Feedback Period */}
        {feedbackChanges.length > 0 && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Gavel className="h-5 w-5 text-primary" />
                Changes from Feedback Period
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Summary of modifications made between the feedback draft and the adopted version.
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              {feedbackChanges.map((change) => {
                const typeConfig = CHANGE_TYPES.find(t => t.value === change.change_type);
                return (
                  <div key={change.id} className={`p-4 rounded-lg border ${change.is_significant ? 'border-primary/40 bg-primary/5' : 'border-border'}`}>
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <Badge variant={change.is_significant ? 'default' : 'outline'} className="text-xs">
                        {typeConfig?.label || change.change_type}
                      </Badge>
                      {change.section_reference && (
                        <span className="text-xs text-muted-foreground font-mono">{change.section_reference}</span>
                      )}
                      {change.is_significant && (
                        <Badge variant="secondary" className="text-xs">
                          <AlertTriangle className="h-3 w-3 mr-1" />
                          Significant
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm font-medium mb-2">{change.summary}</p>
                    {(change.original_text || change.revised_text) && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                        {change.original_text && (
                          <div className="p-3 rounded bg-destructive/10 border border-destructive/20">
                            <p className="text-xs font-medium text-destructive mb-1">Draft version</p>
                            <p className="text-xs">{change.original_text}</p>
                          </div>
                        )}
                        {change.revised_text && (
                          <div className="p-3 rounded bg-green-500/10 border border-green-500/20">
                            <p className="text-xs font-medium text-green-700 dark:text-green-400 mb-1">Adopted version</p>
                            <p className="text-xs">{change.revised_text}</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>
        )}
        <ActFeedbackInsights implementingActId={act.id} />

        {/* Implementing Act Content (Articles & Recitals) */}
        <div className="mb-6">
          <ImplementingActContent implementingActId={act.id} />
        </div>

        {/* Data Tables */}
        <div className="mb-6">
          <ImplementingActDataTables implementingActId={act.id} />
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg">Related EHDS Articles</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {act.relatedArticles.map(artId => {
              const article = articles.find(a => a.article_number === artId);
              return article ? (
                <Link key={artId} to={`/article/${artId}`}>
                  <div className="p-3 rounded-lg bg-muted hover:bg-accent transition-colors">
                    <span className="text-sm text-muted-foreground">Article {artId}</span>
                    <p className="font-medium">{article.title}</p>
                  </div>
                </Link>
              ) : null;
            })}
          </CardContent>
        </Card>

        {/* EU Project Deliverables */}
        {relatedDeliverables.length > 0 && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg">EU Project Deliverables</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {relatedDeliverables.map((deliverable) => (
                <a 
                  key={deliverable.id} 
                  href={deliverable.deliverable_link} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="block"
                >
                  <div className="p-3 rounded-lg bg-muted hover:bg-accent transition-colors">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="font-medium break-words">{deliverable.deliverable_name}</span>
                        <p className="text-sm text-muted-foreground break-words">{deliverable.joint_action_name}</p>
                      </div>
                      <ExternalLink className="h-4 w-4 text-muted-foreground shrink-0" />
                    </div>
                  </div>
                </a>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Published Works */}
        {relatedPublishedWorks.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Published Works</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {relatedPublishedWorks.map((work) => (
                <a 
                  key={work.id} 
                  href={work.link} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="block"
                >
                  <div className="p-3 rounded-lg bg-muted hover:bg-accent transition-colors">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="font-medium break-words">{work.name}</span>
                        <p className="text-sm text-muted-foreground break-words">{work.affiliated_organization}</p>
                      </div>
                      <ExternalLink className="h-4 w-4 text-muted-foreground shrink-0" />
                    </div>
                  </div>
                </a>
              ))}
            </CardContent>
          </Card>
        )}

        {/* LinkedIn Updates */}
        <div className="mb-6">
          <LinkedInPostsSection implementingActId={act.id} />
        </div>
      </div>
    </Layout>
  );
};

export default ImplementingActDetail;
