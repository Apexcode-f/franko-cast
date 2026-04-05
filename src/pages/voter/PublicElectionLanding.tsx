import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { ShieldCheck, UserPlus, Fingerprint, MapPin, Phone, Loader2 } from 'lucide-react';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useAuthStore } from '@/store/useAuthStore';
import type { Election, User } from '@shared/types';
import { toast } from 'sonner';
import { SEO } from '@/components/SEO';
export function PublicElectionLanding() {
  const { id } = useParams();
  const navigate = useNavigate();
  const login = useAuthStore(s => s.login);
  const [phoneVal, setPhoneVal] = useState('');
  const { data: election, isLoading } = useQuery({
    queryKey: ['election-public', id],
    queryFn: () => api<Election>(`/api/elections/${id}`),
    enabled: !!id
  });
  const registerMutation = useMutation({
    mutationFn: (data: { name: string; district: string; phone: string }) =>
      api<User>('/api/voters', { method: 'POST', body: JSON.stringify(data) }),
    onSuccess: (user) => {
      login(user);
      toast.success('Identity verified via FrankoCast phone registry');
      navigate(`/voter?focus=${id}`);
    }
  });
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = fd.get('name') as string;
    const district = fd.get('district') as string;
    if (phoneVal.length !== 9) return toast.error('Enter 9 digits');
    registerMutation.mutate({ name, district, phone: `+233${phoneVal}` });
  };
  if (isLoading) return <div className="min-h-screen flex items-center justify-center">Opening FrankoCast Portal...</div>;
  if (!election || election.status !== 'active') return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-background">
      <Card className="max-w-md w-full border-dashed text-center p-6 space-y-6">
        <CardTitle>Session Unavailable</CardTitle>
        <p className="text-muted-foreground">This FrankoCast election is not currently open for public balloting.</p>
        <Button className="w-full h-12" onClick={() => navigate('/')}>Return to Main Portal</Button>
      </Card>
    </div>
  );
  const electionSchema = {
    "@context": "https://schema.org",
    "@type": "ElectionEvent",
    "name": election.title,
    "description": election.description,
    "startDate": new Date(election.createdAt).toISOString(),
    "location": {
      "@type": "Place",
      "name": election.targetDistrict || "National"
    },
    "organizer": {
      "@type": "Organization",
      "name": "FrankoCast Ghana"
    }
  };
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <SEO 
        title={`Join ${election.title}`} 
        description={election.description}
        jsonLd={electionSchema}
        canonical={`${window.location.origin}/public/election/${id}`}
      />
      <div className="min-h-screen flex flex-col items-center justify-center py-12 md:py-20">
        <div className="mb-10 text-center space-y-3 px-4">
          <div className="h-16 w-16 bg-orange-600 rounded-2xl flex items-center justify-center text-white mx-auto shadow-xl">
            <ShieldCheck className="h-10 w-10" loading="lazy" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-display font-bold">FrankoCast Voter Verification</h1>
          <p className="text-muted-foreground">Public Onboarding for <span className="text-orange-600 font-bold">{election.title}</span></p>
        </div>
        <Card className="w-full max-w-md shadow-2xl border-none bg-card/50 backdrop-blur rounded-3xl overflow-hidden">
          <form onSubmit={handleSubmit}>
            <CardHeader className="bg-muted/30 pb-8">
              <CardTitle className="flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-orange-600" /> Identity Check
              </CardTitle>
              <CardDescription>Anti-duplication logic verified via FrankoCast Ghana mobile ID.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              <div className="space-y-3">
                <Label className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Legal Name</Label>
                <div className="relative">
                  <Fingerprint className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground/50" />
                  <Input name="name" placeholder="Kwame Mensah" className="pl-12 h-14 text-base rounded-xl" required />
                </div>
              </div>
              <div className="space-y-3">
                <Label className="text-sm font-bold uppercase tracking-widest text-muted-foreground">District</Label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground/50" />
                  <Input name="district" placeholder={election.targetDistrict} className="pl-12 h-14 text-base rounded-xl" required />
                </div>
              </div>
              <div className="space-y-3">
                <Label className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Mobile (+233)</Label>
                <div className="flex gap-2">
                  <div className="h-14 flex items-center px-4 rounded-xl bg-muted border font-bold text-sm">+233</div>
                  <div className="relative flex-1">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground/50" />
                    <Input
                      value={phoneVal}
                      onChange={(e) => setPhoneVal(e.target.value.replace(/\D/g, '').slice(0, 9))}
                      placeholder="20 123 4567"
                      className="pl-12 h-14 text-lg font-mono tracking-wider rounded-xl"
                      required
                    />
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-4 pb-8 pt-4">
              <Button type="submit" className="w-full h-16 text-xl bg-orange-600 text-white shadow-xl rounded-2xl" disabled={registerMutation.isPending}>
                {registerMutation.isPending ? <Loader2 className="h-6 w-6 animate-spin" /> : "Verify & Vote"}
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}