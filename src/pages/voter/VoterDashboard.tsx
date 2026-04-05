import React, { useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Vote, Trophy, ShieldCheck, User, Fingerprint, MapPin, LogOut, Info, Loader2 } from 'lucide-react';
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
    onError: (err: any) => {
      toast.error(err.message || 'Registration failed');
    }
  });
  const maskPhone = (phone?: string) => {
    if (!phone || phone.length < 10) return 'Unverified';
    return `${phone.substring(0, 4)} ****${phone.slice(-3)}`;
  };
  const { openElections, closedElections } = useMemo(() => {
    const list = elections ?? [];
    if (!user) return { openElections: [], closedElections: [] };
    // Defensive: check targetDistrict and district existence
    const relevant = list.filter(e => {
      const eDist = e.targetDistrict ?? 'National';
      const uDist = user.district ?? '';
      return eDist === 'National' || eDist === uDist;
    });
    return {
      openElections: relevant.filter(e => e.status === 'active'),
      closedElections: relevant.filter(e => e.status === 'closed')
    };
  }, [elections, user]);
  const displayElections = focusId ? openElections.filter(e => e.id === focusId) : openElections;
  if (!user) return null;
  const isVerified = !!user.phone;
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-10">
      <SEO title="Voter Dashboard" />
      <ThemeToggle />
      <header className="flex flex-col md:flex-row justify-between items-center text-center md:text-left gap-6 p-8 bg-card/50 backdrop-blur rounded-3xl border shadow-sm">
        <div className="flex flex-col md:flex-row items-center gap-5">
          <div className="h-16 w-16 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg">
            <User className="h-8 w-8" />
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight">{user.name}</h1>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
              <Badge variant="secondary" className="bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-900/30 dark:text-blue-400">
                <ShieldCheck className="h-3 w-3 mr-1" /> {maskPhone(user.phone)}
              </Badge>
              <Badge variant="outline" className="uppercase tracking-wider text-[10px]">{user.district || 'Ghana National'}</Badge>
            </div>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
          {!isVerified && (
            <Button onClick={() => setIsRegOpen(true)} className="w-full sm:w-auto h-12 px-8 bg-orange-600 hover:bg-orange-700 shadow-lg">
              <Fingerprint className="h-4 w-4 mr-2" /> Verify Identity
            </Button>
          )}
          <Button variant="ghost" className="w-full sm:w-auto h-12 text-muted-foreground hover:text-destructive" onClick={() => { logout(); navigate('/'); }}>
            <LogOut className="h-4 w-4 mr-2" /> Sign Out
          </Button>
        </div>
      </header>
      {!isVerified ? (
        <Card className="p-12 text-center rounded-3xl border-2 border-dashed bg-orange-50/30 dark:bg-orange-950/10">
          <div className="max-w-md mx-auto space-y-6">
            <div className="h-20 w-20 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mx-auto text-orange-600">
              <ShieldCheck className="h-10 w-10" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold">Authentication Required</h2>
              <p className="text-muted-foreground">To maintain integrity, please link your Ghana phone number to access active ballots.</p>
            </div>
            <Button size="lg" className="h-14 w-full bg-orange-600" onClick={() => setIsRegOpen(true)}>Start Verification</Button>
          </div>
        </Card>
      ) : (
        <section className="space-y-6">
          <div className="flex items-center gap-3 px-2">
            <div className="h-10 w-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/40 flex items-center justify-center text-emerald-600">
              <Vote className="h-5 w-5" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight">Active Ballots</h2>
          </div>
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => <div key={i} className="h-64 rounded-3xl bg-muted animate-pulse" />)}
            </div>
          ) : displayElections.length === 0 ? (
            <div className="py-20 text-center bg-muted/20 rounded-3xl border-2 border-dashed">
              <Info className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
              <p className="text-muted-foreground font-medium">No elections currently match your eligibility.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {displayElections.map(election => {
                // Defensive: Ensure votedUserIds is array
                const hasVoted = Array.isArray(election.votedUserIds) && election.votedUserIds.includes(user.id);
                return (
                  <Card key={election.id} className={cn(
                    "overflow-hidden border-2 transition-all duration-300 rounded-3xl bg-card/50",
                    hasVoted ? "opacity-75" : "hover:border-blue-500 hover:shadow-2xl hover:-translate-y-1"
                  )}>
                    <div className={cn("h-2 w-full", hasVoted ? "bg-emerald-500" : "bg-blue-600")} />
                    <CardHeader className="p-6 pb-2">
                      <CardTitle className="text-xl font-bold">{election.title}</CardTitle>
                      <CardDescription className="line-clamp-2 mt-2">{election.description}</CardDescription>
                    </CardHeader>
                    <CardFooter className="p-6 pt-4">
                      <Button
                        className={cn("w-full h-14 text-lg font-bold rounded-2xl", hasVoted ? "bg-secondary text-secondary-foreground" : "bg-blue-600")}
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
            <Trophy className="h-7 w-7 text-orange-600" />
            <h2 className="text-2xl font-bold">Past Outcomes</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {closedElections.map(election => (
              <Card key={election.id} className="rounded-3xl border-none shadow-sm bg-card/50">
                <CardHeader>
                  <CardTitle className="text-lg">{election.title}</CardTitle>
                  <CardDescription>Official counts are now certified.</CardDescription>
                </CardHeader>
                <CardFooter>
                  <Button variant="outline" className="w-full h-12 rounded-2xl" onClick={() => navigate(`/voter/results/${election.id}`)}>
                    View Certification
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </section>
      )}
      {/* Verification Modal */}
      <Dialog open={isRegOpen} onOpenChange={setIsRegOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            registerMutation.mutate({ 
              name: fd.get('name') as string, 
              district: fd.get('district') as string, 
              phone: `+233${phoneVal}` 
            });
          }} className="space-y-6">
            <DialogHeader>
              <DialogTitle>Voter Verification</DialogTitle>
              <DialogDescription>Link your identity to your mobile number for secure balloting.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Full Name</Label>
                <Input name="name" defaultValue={user.name} required className="h-12" />
              </div>
              <div className="space-y-2">
                <Label>Electoral District</Label>
                <Input name="district" placeholder="e.g. Accra Central" required className="h-12" />
              </div>
              <div className="space-y-2">
                <Label>Phone Number (+233)</Label>
                <Input
                  value={phoneVal}
                  onChange={(e) => setPhoneVal(e.target.value.replace(/\D/g, '').slice(0, 9))}
                  placeholder="20 123 4567"
                  className="h-12 font-mono text-lg"
                  required
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit" className="w-full h-14 text-lg bg-blue-600" disabled={registerMutation.isPending || phoneVal.length !== 9}>
                {registerMutation.isPending ? "Validating..." : "Confirm Identity"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}