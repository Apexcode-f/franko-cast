import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { ShieldCheck, UserPlus, Fingerprint, MapPin } from 'lucide-react';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useAuthStore } from '@/store/useAuthStore';
import type { Election, User } from '@shared/types';
import { toast } from 'sonner';
export function PublicElectionLanding() {
  const { id } = useParams();
  const navigate = useNavigate();
  const login = useAuthStore(s => s.login);
  const { data: election, isLoading } = useQuery({
    queryKey: ['election-public', id],
    queryFn: () => api<Election>(`/api/elections/${id}`),
    enabled: !!id
  });
  const registerMutation = useMutation({
    mutationFn: (data: { name: string; district: string }) => 
      api<User>('/api/voters', { 
        method: 'POST', 
        body: JSON.stringify({ ...data, id: `pub-${crypto.randomUUID().slice(0, 8)}` }) 
      }),
    onSuccess: (user) => {
      login(user);
      toast.success('Onboarding complete');
      navigate(`/voter?focus=${id}`);
    },
    onError: (err: any) => toast.error(err.message || 'Registration failed')
  });
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const district = formData.get('district') as string;
    if (!name || !district) {
      return toast.error('Please fill in all fields');
    }
    registerMutation.mutate({ name, district });
  };
  if (isLoading) return <div className="min-h-screen flex items-center justify-center font-display">Initializing Secure Tunnel...</div>;
  if (!election || election.status !== 'active') {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-background">
        <Card className="max-w-md w-full border-dashed">
          <CardHeader className="text-center">
            <CardTitle>Election Unavailable</CardTitle>
            <CardDescription>This election has either concluded or is not yet open for public voting.</CardDescription>
          </CardHeader>
          <CardFooter>
            <Button className="w-full" onClick={() => navigate('/')}>Return Home</Button>
          </CardFooter>
        </Card>
      </div>
    );
  }
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="min-h-screen flex flex-col items-center justify-center py-12">
        <div className="mb-8 text-center space-y-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 mb-4">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="text-4xl font-display font-bold tracking-tight">Voter Onboarding</h1>
          <p className="text-muted-foreground text-lg">You've been invited to participate in:</p>
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{election.title}</p>
        </div>
        <Card className="w-full max-w-md shadow-2xl border-none bg-card/50 backdrop-blur">
          <form onSubmit={handleSubmit}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserPlus className="h-5 w-5" /> Anonymous Registration
              </CardTitle>
              <CardDescription>
                No account required. Your identity is cryptographically decoupled from your ballot.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-medium">Full Name (or Pseudonym)</Label>
                <div className="relative">
                  <Fingerprint className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input id="name" name="name" placeholder="John Doe" className="pl-10" required />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="district" className="text-sm font-medium">Your District</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input id="district" name="district" placeholder={election.targetDistrict || "e.g. District A"} className="pl-10" required />
                </div>
                <p className="text-xs text-muted-foreground italic">Note: Only eligible districts can cast votes in this election.</p>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
              <Button type="submit" className="w-full h-12 text-lg bg-blue-600 hover:bg-blue-700" disabled={registerMutation.isPending}>
                {registerMutation.isPending ? "Generating Secure Token..." : "Join Election Portal"}
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                By joining, you agree to the anonymous electoral process and data decoupling standards.
              </p>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}