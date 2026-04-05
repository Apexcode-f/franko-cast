import React, { useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Vote, CheckCircle2, LayoutGrid, LogOut, Info, Trophy, ShieldCheck, User, Fingerprint, MapPin, Phone, Loader2 } from 'lucide-react';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useAuthStore } from '@/store/useAuthStore';
import type { Election, User as UserType } from '@shared/types';
import { ThemeToggle } from '@/components/ThemeToggle';
import { format, isValid } from 'date-fns';
import { cn } from '@/lib/utils';
import { SEO } from '@/components/SEO';
import { toast } from 'sonner';
export function VoterDashboard() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const focusId = searchParams.get('focus');
  const user = useAuthStore(s => s.user);
  const logout = useAuthStore(s => s.logout);
  const updateUser = useAuthStore(s => s.updateUser);
  const [isRegOpen, setIsRegOpen] = useState(false);
  const [phoneVal, setPhoneVal] = useState('');
  const { data: elections, isLoading } = useQuery({
    queryKey: ['elections'],
    queryFn: () => api<Election[]>('/api/elections'),
    refetchInterval: 15000
  });
  const registerMutation = useMutation({
    mutationFn: (data: { name: string; district: string; phone: string }) =>
      api<UserType>('/api/voters', { method: 'POST', body: JSON.stringify(data) }),
    onSuccess: (newUser) => {
      updateUser(newUser);
      queryClient.invalidateQueries({ queryKey: ['elections'] });
      setIsRegOpen(false);
      toast.success('Identity verified and registered');
    },
    onError: (err: any) => toast.error(err.message || 'Registration failed')
  });
  const maskPhone = (phone?: string) => {
    if (!phone || typeof phone !== 'string' || phone.trim() === '') return 'Unverified Identity';
    const trimmed = phone.trim();
    try {
      const clean = trimmed.replace(/\+/g, '');
      if (clean.length < 7) return trimmed;
      const start = trimmed.startsWith('+') ? 4 : 3;
      return `${trimmed.substring(0, start)} ******${trimmed.slice(-3)}`;
    } catch {
      return 'Verified Identity';
    }
  };
  const { openElections, closedElections } = useMemo(() => {
    const list = elections ?? [];
    if (!user) return { openElections: [], closedElections: [] };
    const relevant = list.filter(e =>
      e.targetDistrict === 'National' || e.targetDistrict === (user.district || 'National')
    );
    return {
      openElections: relevant.filter(e => e.status === 'active'),
      closedElections: relevant.filter(e => e.status === 'closed')
    };
  }, [elections, user]);
  const displayElections = focusId
    ? openElections.filter(e => e.id === focusId)
    : openElections;
  if (!user) {
    return null;
  }
  const isVerified = !!user.phone && user.phone.trim() !== '';
  const formatElectionDate = (ts: number | undefined) => {
    if (!ts) return 'Recent';
    const date = new Date(ts);
    return isValid(date) ? format(date, 'MMM yyyy') : 'Recent';
  };
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <SEO title="Voter Dashboard" description="Securely cast your vote and view results." />
      <ThemeToggle />
      <div className="py-8 md:py-12 space-y-10 animate-fade-in">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 p-6 md:p-8 bg-card/40 backdrop-blur-sm rounded-3xl border border-border/50 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
              <User className="h-7 w-7" />
            </div>
            <div className="space-y-1">
              <h1 className="text-2xl md:text-3xl font-display font-bold tracking-tight">{user.name || 'Anonymous Voter'}</h1>
              <div className="flex flex-wrap items-center gap-2">
                <div className={cn(
                  "flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold border",
                  isVerified
                    ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border-blue-100/50"
                    : "bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 border-orange-100/50"
                )}>
                  <ShieldCheck className="h-3 w-3" /> {maskPhone(user.phone)}
                </div>
                <Badge variant="secondary" className="uppercase tracking-widest text-[9px] font-bold py-0.5">
                  {user.district || 'Unassigned'}
                </Badge>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {!isVerified && (
              <Dialog open={isRegOpen} onOpenChange={setIsRegOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-orange-600 hover:bg-orange-700 text-white gap-2 shadow-lg">
                    <Fingerprint className="h-4 w-4" /> Register Identity
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    const fd = new FormData(e.currentTarget);
                    registerMutation.mutate({
                      name: fd.get('name') as string,
                      district: fd.get('district') as string,
                      phone: `+233${phoneVal}`
                    });
                  }} className="space-y-4">
                    <DialogHeader>
                      <DialogTitle>Ghana Voter Registration</DialogTitle>
                      <DialogDescription>Link your profile to a verified phone number to unlock ballots.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <Label>Full Legal Name</Label>
                        <Input name="name" defaultValue={user.name} required />
                      </div>
                      <div className="space-y-1">
                        <Label>District</Label>
                        <Input name="district" placeholder="e.g. Accra Central" required />
                      </div>
                      <div className="space-y-1">
                        <Label>Phone Number</Label>
                        <div className="flex gap-2">
                          <div className="bg-muted border rounded-md px-3 flex items-center text-sm font-mono">+233</div>
                          <Input
                            value={phoneVal}
                            onChange={(e) => setPhoneVal(e.target.value.replace(/\D/g, '').slice(0, 9))}
                            placeholder="201234567"
                            className="font-mono"
                            required
                          />
                        </div>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button type="submit" className="w-full bg-blue-600" disabled={registerMutation.isPending || phoneVal.length !== 9}>
                        {registerMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : "Complete Verification"}
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            )}
            <Button variant="ghost" className="gap-2 text-muted-foreground hover:text-destructive group px-4" onClick={() => { logout(); navigate('/'); }}>
              <LogOut className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" /> Sign Out
            </Button>
          </div>
        </header>
        {!isVerified ? (
          <Card className="bg-orange-50/50 dark:bg-orange-950/10 border-orange-200/50 p-12 text-center rounded-3xl border-2 border-dashed">
            <div className="max-w-md mx-auto space-y-6">
              <div className="h-20 w-20 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mx-auto">
                <ShieldCheck className="h-10 w-10 text-orange-600" />
              </div>
              <div className="space-y-2">
                <h2 className="text-3xl font-bold">Identity Verification Required</h2>
                <p className="text-muted-foreground">To maintain electoral integrity, you must link your account to a unique Ghana phone number before accessing active ballots.</p>
              </div>
              <Button size="lg" className="bg-orange-600 hover:bg-orange-700 h-14 px-8 text-lg" onClick={() => setIsRegOpen(true)}>
                Start Verification Process
              </Button>
            </div>
          </Card>
        ) : (
          <section className="space-y-6">
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-emerald-100 dark:bg-emerald-950/40 flex items-center justify-center">
                  <Vote className="h-4 w-4 text-emerald-600" />
                </div>
                <h2 className="text-2xl font-bold tracking-tight">Active Ballots</h2>
              </div>
            </div>
            {isLoading ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map(i => <div key={i} className="h-64 rounded-3xl bg-muted/50 animate-pulse" />)}
              </div>
            ) : openElections.length === 0 ? (
              <Card className="bg-muted/10 border-dashed border-2 py-20 text-center rounded-3xl">
                <Info className="h-12 w-12 text-muted-foreground/60 mx-auto mb-4" />
                <p className="text-muted-foreground font-medium text-lg">No active elections currently match your district ({user.district || 'National'}).</p>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {displayElections.map(election => {
                  const hasVoted = Array.isArray(election.votedUserIds) && election.votedUserIds.includes(user.id);
                  return (
                    <Card key={election.id} className={cn(
                      "group overflow-hidden border-2 transition-all duration-300 rounded-3xl bg-card/50",
                      hasVoted ? "opacity-75 grayscale-[0.2]" : "hover:border-blue-500 hover:shadow-2xl hover:bg-card"
                    )}>
                      <div className={cn("h-2 w-full", hasVoted ? "bg-emerald-500" : "bg-blue-600")} />
                      <CardHeader>
                        <CardTitle className="text-xl font-bold leading-snug">{election.title || 'Unnamed Election'}</CardTitle>
                        <CardDescription className="line-clamp-2 mt-2">{election.description || 'No description provided.'}</CardDescription>
                      </CardHeader>
                      <CardFooter>
                        <Button
                          className={cn("w-full h-12 rounded-2xl font-bold", hasVoted ? "bg-secondary" : "bg-blue-600")}
                          disabled={hasVoted}
                          onClick={() => navigate(`/voter/election/${election.id}`)}
                        >
                          {hasVoted ? 'Ballot Cast' : 'Vote Now'}
                        </Button>
                      </CardFooter>
                    </Card>
                  );
                })}
              </div>
            )}
          </section>
        )}
        {isVerified && closedElections.length > 0 && (
          <section className="space-y-6 pt-12 border-t">
            <div className="flex items-center gap-3">
              <Trophy className="h-6 w-6 text-orange-600" />
              <h2 className="text-2xl font-bold tracking-tight">Recent Outcomes</h2>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {closedElections.map(election => (
                <Card key={election.id} className="rounded-3xl">
                  <CardHeader>
                    <CardTitle className="text-lg">{election.title || 'Past Election'}</CardTitle>
                    <CardDescription>Concluded {formatElectionDate(election.createdAt)}</CardDescription>
                  </CardHeader>
                  <CardFooter>
                    <Button variant="outline" className="w-full rounded-2xl" onClick={() => navigate(`/voter/results/${election.id}`)}>
                      View Results
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}