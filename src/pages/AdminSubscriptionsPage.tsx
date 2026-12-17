import { invokeService } from "@/lib/invoke-service";
import { useEffect, useState } from 'react';
import { Link, useNavigate } from '@/lib/router-compat';
import { ArrowLeft, Mail, Trash2, Globe, FileText, CheckCircle, XCircle, RefreshCw, Send, Loader2, Newspaper, Sparkles, Wand2, Activity } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import NewsletterRichEditor from '@/components/admin/NewsletterRichEditor';
import { Input } from '@/components/ui/input';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import Layout from '@/components/Layout';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';

const AdminSubscriptionsPage = () => {
  const { user, loading, isAdmin } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [newsletterSubject, setNewsletterSubject] = useState('');
  const [newsletterBody, setNewsletterBody] = useState('');
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiTone, setAiTone] = useState<'balanced' | 'formal' | 'casual'>('balanced');
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/admin/auth');
    } else if (!loading && user && !isAdmin) {
      toast({
        title: 'Access Denied',
        description: 'You need admin access to manage subscriptions.',
        variant: 'destructive',
      });
      navigate('/admin');
    }
  }, [user, loading, isAdmin, navigate, toast]);

  // Implementing act subscriptions
  const { data: subscriptions = [], isLoading } = useQuery({
    queryKey: ['admin-subscriptions'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('implementing_act_subscriptions')
        .select(`
          *,
          implementing_acts (
            id,
            title
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!user && isAdmin,
  });

  // Newsletter subscriptions
  const { data: newsletterSubs = [], isLoading: newsletterLoading } = useQuery({
    queryKey: ['admin-newsletter-subscriptions'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('newsletter_subscriptions')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!user && isAdmin,
  });

  // Email send logs
  const { data: emailLogs = [], isLoading: emailLogsLoading } = useQuery({
    queryKey: ['admin-email-logs'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('email_send_log')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200);

      if (error) throw error;
      
      // Deduplicate by message_id, keeping the latest status
      const byMessageId = new Map<string, typeof data[0]>();
      for (const row of data) {
        const key = row.message_id || row.id;
        if (!byMessageId.has(key)) {
          byMessageId.set(key, row);
        }
      }
      return Array.from(byMessageId.values());
    },
    enabled: !!user && isAdmin,
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('implementing_act_subscriptions')
        .delete()
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-subscriptions'] });
      toast({ title: 'Subscription Deleted', description: 'The subscription has been removed.' });
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to delete subscription.', variant: 'destructive' });
    },
  });

  const deleteNewsletterMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('newsletter_subscriptions')
        .delete()
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-newsletter-subscriptions'] });
      toast({ title: 'Subscriber Removed', description: 'The newsletter subscriber has been removed.' });
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to remove subscriber.', variant: 'destructive' });
    },
  });

  const resendMutation = useMutation({
    mutationFn: async (subscriptionId: string) => {
      const { error } = await invokeService('send-verification-email', {
        body: { subscription_id: subscriptionId },
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast({ title: 'Verification Email Sent', description: 'The verification email has been resent.' });
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to resend verification email.', variant: 'destructive' });
    },
  });

  const resendNewsletterMutation = useMutation({
    mutationFn: async (subscriptionId: string) => {
      const { error } = await invokeService('send-verification-email', {
        body: { subscription_id: subscriptionId, type: 'newsletter' },
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast({ title: 'Verification Email Sent', description: 'Newsletter verification email has been resent.' });
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to resend verification email.', variant: 'destructive' });
    },
  });

  const sendNewsletterMutation = useMutation({
    mutationFn: async ({ subject, body }: { subject: string; body: string }) => {
      const { data, error } = await invokeService('send-weekly-newsletter', {
        body: { subject, body },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      return data;
    },
    onSuccess: (data) => {
      toast({
        title: 'Newsletter Sent!',
        description: `Successfully sent to ${data?.sent_count || 0} verified subscribers.`,
      });
      setNewsletterSubject('');
      setNewsletterBody('');
    },
    onError: (error: Error) => {
      toast({ title: 'Error', description: error.message || 'Failed to send newsletter.', variant: 'destructive' });
    },
  });

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <p>Loading...</p>
        </div>
      </Layout>
    );
  }

  if (!user || !isAdmin) {
    return null;
  }

  const globalSubscriptions = subscriptions.filter(s => s.subscribe_all);
  const specificSubscriptions = subscriptions.filter(s => !s.subscribe_all);
  const verifiedCount = subscriptions.filter(s => s.verified).length;
  const unverifiedCount = subscriptions.filter(s => !s.verified).length;

  const newsletterVerified = newsletterSubs.filter(s => s.is_verified && !s.unsubscribed_at).length;
  const newsletterPending = newsletterSubs.filter(s => !s.is_verified && !s.unsubscribed_at).length;
  const newsletterUnsubscribed = newsletterSubs.filter(s => s.unsubscribed_at).length;

  return (
    <Layout>
      <div className="max-w-6xl mx-auto p-4 md:p-6 animate-fade-in">
        <div className="flex items-center gap-4 mb-6">
          <Link to="/admin">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold font-serif">Email Subscriptions</h1>
            <p className="text-muted-foreground">
              Manage newsletter and implementing act alert subscriptions
            </p>
          </div>
        </div>

        <Tabs defaultValue="newsletter" className="space-y-6">
          <TabsList>
            <TabsTrigger value="newsletter" className="flex items-center gap-2">
              <Newspaper className="h-4 w-4" />
              Newsletter ({newsletterSubs.length})
            </TabsTrigger>
            <TabsTrigger value="alerts" className="flex items-center gap-2">
              <Mail className="h-4 w-4" />
              IA Alerts ({subscriptions.length})
            </TabsTrigger>
            <TabsTrigger value="email-logs" className="flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Email Logs
            </TabsTrigger>
          </TabsList>

          {/* Newsletter Tab */}
          <TabsContent value="newsletter" className="space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Total</CardDescription>
                  <CardTitle className="text-3xl">{newsletterSubs.length}</CardTitle>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Verified</CardDescription>
                  <CardTitle className="text-3xl flex items-center gap-2 text-green-600">
                    <CheckCircle className="h-6 w-6" />
                    {newsletterVerified}
                  </CardTitle>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Pending</CardDescription>
                  <CardTitle className="text-3xl flex items-center gap-2 text-amber-600">
                    <XCircle className="h-6 w-6" />
                    {newsletterPending}
                  </CardTitle>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Unsubscribed</CardDescription>
                  <CardTitle className="text-3xl text-muted-foreground">
                    {newsletterUnsubscribed}
                  </CardTitle>
                </CardHeader>
              </Card>
            </div>

            {/* AI Draft Generator */}
            <Card className="border-dashed">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5" />
                  AI Newsletter Assistant
                </CardTitle>
                <CardDescription>
                  Generate a newsletter draft using AI based on recent platform updates
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Custom instructions (optional)</label>
                  <Textarea
                    placeholder="e.g. Focus on the new implementing act adoption, mention the upcoming deadlines..."
                    value={aiPrompt}
                    onChange={e => setAiPrompt(e.target.value)}
                    rows={3}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Tone</label>
                  <Select value={aiTone} onValueChange={(v: 'balanced' | 'formal' | 'casual') => setAiTone(v)}>
                    <SelectTrigger className="w-[200px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="balanced">Balanced</SelectItem>
                      <SelectItem value="formal">Formal</SelectItem>
                      <SelectItem value="casual">Casual</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  variant="outline"
                  onClick={async () => {
                    setIsGenerating(true);
                    try {
                      const { data, error } = await invokeService('generate-newsletter-draft', {
                        body: { prompt: aiPrompt || undefined, tone: aiTone },
                      });
                      if (error) throw error;
                      if (data?.error) throw new Error(data.error);
                      if (data?.draft) setNewsletterBody(data.draft);
                      if (data?.suggestedSubject && !newsletterSubject) setNewsletterSubject(data.suggestedSubject);
                      toast({ title: 'Draft Generated', description: 'AI draft loaded into the composer. Review and edit before sending.' });
                    } catch (e: any) {
                      toast({ title: 'Generation Failed', description: e.message || 'Could not generate draft.', variant: 'destructive' });
                    } finally {
                      setIsGenerating(false);
                    }
                  }}
                  disabled={isGenerating}
                >
                  {isGenerating ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <Wand2 className="h-4 w-4 mr-2" />
                  )}
                  {isGenerating ? 'Generating...' : 'Generate Draft'}
                </Button>
              </CardContent>
            </Card>

            {/* Send Newsletter */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Send className="h-5 w-5" />
                  Send Newsletter
                </CardTitle>
                <CardDescription>
                  Compose and send a weekly update to {newsletterVerified} verified subscriber{newsletterVerified !== 1 ? 's' : ''}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Subject</label>
                  <Input
                    placeholder="e.g. EHDS Weekly Update – April 9, 2026"
                    value={newsletterSubject}
                    onChange={e => setNewsletterSubject(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Body</label>
                  <NewsletterRichEditor
                    value={newsletterBody}
                    onChange={setNewsletterBody}
                    placeholder="Write your newsletter content here..."
                  />
                </div>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      disabled={!newsletterSubject.trim() || !newsletterBody.trim() || sendNewsletterMutation.isPending || newsletterVerified === 0}
                    >
                      {sendNewsletterMutation.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : (
                        <Send className="h-4 w-4 mr-2" />
                      )}
                      Send to {newsletterVerified} subscriber{newsletterVerified !== 1 ? 's' : ''}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Send Newsletter?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will send "{newsletterSubject}" to {newsletterVerified} verified subscriber{newsletterVerified !== 1 ? 's' : ''}. This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => sendNewsletterMutation.mutate({ subject: newsletterSubject, body: newsletterBody })}>
                        Send Newsletter
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </CardContent>
            </Card>

            {/* Subscribers Table */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Newspaper className="h-5 w-5" />
                  Newsletter Subscribers
                </CardTitle>
                <CardDescription>All users subscribed to the weekly newsletter</CardDescription>
              </CardHeader>
              <CardContent>
                {newsletterLoading ? (
                  <div className="space-y-2">
                    {[1, 2, 3, 4, 5].map(i => (
                      <Skeleton key={i} className="h-12 w-full" />
                    ))}
                  </div>
                ) : newsletterSubs.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Newspaper className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No newsletter subscribers yet</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Email</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Source</TableHead>
                          <TableHead>Subscribed</TableHead>
                          <TableHead className="w-[80px]">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {newsletterSubs.map((sub) => (
                          <TableRow key={sub.id}>
                            <TableCell className="font-medium">{sub.email}</TableCell>
                            <TableCell>
                              {sub.unsubscribed_at ? (
                                <Badge variant="outline" className="text-muted-foreground">Unsubscribed</Badge>
                              ) : sub.is_verified ? (
                                <Badge variant="outline" className="text-green-600 border-green-600">
                                  <CheckCircle className="h-3 w-3 mr-1" />
                                  Verified
                                </Badge>
                              ) : (
                                <Badge variant="outline" className="text-amber-600 border-amber-600">
                                  <XCircle className="h-3 w-3 mr-1" />
                                  Pending
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell className="text-muted-foreground capitalize">{sub.source || 'website'}</TableCell>
                            <TableCell className="text-muted-foreground">
                              {sub.created_at ? format(new Date(sub.created_at), 'MMM d, yyyy') : '—'}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                {!sub.is_verified && !sub.unsubscribed_at && (
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8"
                                        onClick={() => resendNewsletterMutation.mutate(sub.id)}
                                        disabled={resendNewsletterMutation.isPending}
                                      >
                                        <RefreshCw className={`h-4 w-4 ${resendNewsletterMutation.isPending ? 'animate-spin' : ''}`} />
                                      </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>Resend verification email</TooltipContent>
                                  </Tooltip>
                                )}
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive">
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>Remove Subscriber?</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        This will remove {sub.email} from the newsletter. This action cannot be undone.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                                      <AlertDialogAction
                                        onClick={() => deleteNewsletterMutation.mutate(sub.id)}
                                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                      >
                                        Remove
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* IA Alerts Tab */}
          <TabsContent value="alerts" className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Total</CardDescription>
                  <CardTitle className="text-3xl">{subscriptions.length}</CardTitle>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Verified</CardDescription>
                  <CardTitle className="text-3xl flex items-center gap-2 text-green-600">
                    <CheckCircle className="h-6 w-6" />
                    {verifiedCount}
                  </CardTitle>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Pending</CardDescription>
                  <CardTitle className="text-3xl flex items-center gap-2 text-amber-600">
                    <XCircle className="h-6 w-6" />
                    {unverifiedCount}
                  </CardTitle>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>All Updates</CardDescription>
                  <CardTitle className="text-3xl flex items-center gap-2">
                    <Globe className="h-6 w-6 text-primary" />
                    {globalSubscriptions.length}
                  </CardTitle>
                </CardHeader>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="h-5 w-5" />
                  Implementing Act Alert Subscriptions
                </CardTitle>
                <CardDescription>Users subscribed to receive status change alerts</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-2">
                    {[1, 2, 3, 4, 5].map(i => (
                      <Skeleton key={i} className="h-12 w-full" />
                    ))}
                  </div>
                ) : subscriptions.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Mail className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No subscriptions yet</p>
                    <p className="text-sm">Users can subscribe from the implementing acts pages</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Email</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>Implementing Act</TableHead>
                          <TableHead>Subscribed</TableHead>
                          <TableHead className="w-[100px]">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {subscriptions.map((subscription) => (
                          <TableRow key={subscription.id}>
                            <TableCell className="font-medium">{subscription.email}</TableCell>
                            <TableCell>
                              {subscription.verified ? (
                                <Badge variant="outline" className="text-green-600 border-green-600">
                                  <CheckCircle className="h-3 w-3 mr-1" />
                                  Verified
                                </Badge>
                              ) : (
                                <Badge variant="outline" className="text-amber-600 border-amber-600">
                                  <XCircle className="h-3 w-3 mr-1" />
                                  Pending
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell>
                              {subscription.subscribe_all ? (
                                <Badge className="bg-primary">
                                  <Globe className="h-3 w-3 mr-1" />
                                  All Updates
                                </Badge>
                              ) : (
                                <Badge variant="outline">
                                  <FileText className="h-3 w-3 mr-1" />
                                  Specific
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell>
                              {subscription.subscribe_all ? (
                                <span className="text-muted-foreground">All implementing acts</span>
                              ) : subscription.implementing_acts ? (
                                <Link
                                  to={`/implementing-acts/${subscription.implementing_act_id}`}
                                  className="text-primary hover:underline"
                                >
                                  {subscription.implementing_acts.title}
                                </Link>
                              ) : (
                                <span className="text-muted-foreground">Unknown</span>
                              )}
                            </TableCell>
                            <TableCell className="text-muted-foreground">
                              {format(new Date(subscription.created_at), 'MMM d, yyyy')}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                {!subscription.verified && (
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8"
                                        onClick={() => resendMutation.mutate(subscription.id)}
                                        disabled={resendMutation.isPending}
                                      >
                                        <RefreshCw className={`h-4 w-4 ${resendMutation.isPending ? 'animate-spin' : ''}`} />
                                      </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>Resend verification email</TooltipContent>
                                  </Tooltip>
                                )}
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive">
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>Delete Subscription?</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        This will remove {subscription.email} from receiving status alerts. This action cannot be undone.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                                      <AlertDialogAction
                                        onClick={() => deleteMutation.mutate(subscription.id)}
                                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                      >
                                        Delete
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
        </TabsContent>

          {/* Email Logs Tab */}
          <TabsContent value="email-logs" className="space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Total Sent</CardDescription>
                  <CardTitle className="text-3xl">{emailLogs.filter(l => l.status === 'sent').length}</CardTitle>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Failed</CardDescription>
                  <CardTitle className="text-3xl text-destructive">{emailLogs.filter(l => l.status === 'failed' || l.status === 'dlq').length}</CardTitle>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Pending</CardDescription>
                  <CardTitle className="text-3xl">{emailLogs.filter(l => l.status === 'pending').length}</CardTitle>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Total Logs</CardDescription>
                  <CardTitle className="text-3xl">{emailLogs.length}</CardTitle>
                </CardHeader>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Email Send History
                </CardTitle>
                <CardDescription>Log of all outgoing emails (deduplicated by message)</CardDescription>
              </CardHeader>
              <CardContent>
                {emailLogsLoading ? (
                  <div className="space-y-2">
                    {[1, 2, 3, 4, 5].map(i => (
                      <Skeleton key={i} className="h-12 w-full" />
                    ))}
                  </div>
                ) : emailLogs.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">No email logs yet. Logs will appear after you send a newsletter.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Template</TableHead>
                          <TableHead>Recipient</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Sent At</TableHead>
                          <TableHead>Error</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {emailLogs.map((log) => (
                          <TableRow key={log.id}>
                            <TableCell>
                              <Badge variant="outline">{log.template_name}</Badge>
                            </TableCell>
                            <TableCell className="font-mono text-sm">{log.recipient_email}</TableCell>
                            <TableCell>
                              <Badge
                                variant={log.status === 'sent' ? 'default' : log.status === 'pending' ? 'secondary' : 'destructive'}
                              >
                                {log.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {format(new Date(log.created_at), 'MMM d, yyyy HH:mm')}
                            </TableCell>
                            <TableCell className="text-sm text-destructive max-w-[200px] truncate">
                              {log.error_message || '—'}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
};

export default AdminSubscriptionsPage;
