import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { ShieldCheck, UserPlus, Fingerprint, MapPin, Phone } from 'lucide-react';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useAuthStore } from '@/store/useAuthStore';
import type { Election, User } from '@shared/types';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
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
      api<User>('/api/voters', {
        method: 'POST',
        body: JSON.stringify(data)
      }),
    onSuccess: (user) => {
      login(user);
      toast.success('Identity verified via phone registry');
      navigate(`/voter?focus=${id}`);
    },
    onError: (err: any) => {
      toast.error(err.message || 'Verification failed. This number might already be registered.');
    }
  });
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '');
    if (val.length <= 9) {
      setPhoneVal(val);
    }
  };
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const district = formData.get('district') as string;
    const phone = `+233${phoneVal}`;
    if (!name || !district || phoneVal.length !== 9) {
      return toast.error('Please provide a valid Ghana phone number and all details');
    }
    registerMutation.mutate({ name, district, phone });
  };
  if (isLoading) return <div className="min-h-screen flex items-center justify-center font-display">Initializing Secure Tunnel...</div>;
  if (!election || election.status !== 'active') {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-background">
        <SEO title="Election Unavailable" noindex />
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
      <SEO 
        title={`Voter Registration: ${election.title}`}
        description={`Join the voting process for ${election.title}. Verify your Ghana phone number to cast your anonymous ballot securely.`}
        ogImage="https://images.unsplash.com/photo-1540910419892-f0c74b0e8968?auto=format&fit=crop&q=80&w=1200"
      />
      <div className="min-h-screen flex flex-col items-center justify-center py-12">
        <div className="mb-8 text-center space-y-2 animate-fade-in">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 mb-4">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="text-4xl font-display font-bold tracking-tight">Electoral Onboarding</h1>
          <p className="text-muted-foreground text-lg">Ghana Voter Verification Portal for:</p>
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{election.title}</p>
        </div>
        <Card className="w-full max-w-md shadow-2xl border-none bg-card/50 backdrop-blur animate-slide-up">
          <form onSubmit={handleSubmit}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserPlus className="h-5 w-5" /> Verified Registration
              </CardTitle>
              <CardDescription>
                Identities are verified via phone number to prevent duplicate voting.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-medium">Full Name</Label>
                <div className="relative">
                  <Fingerprint className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input id="name" name="name" placeholder="Kwame Mensah" className="pl-10" required />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="district" className="text-sm font-medium">District</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input id="district" name="district" placeholder={election.targetDistrict || "e.g. Kumasi Central"} className="pl-10" required />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-sm font-medium">Ghana Phone Number</Label>
                <div className="flex gap-2">
                  <div className="flex items-center px-3 rounded-md bg-muted border border-input text-sm font-mono font-bold">
                    +233
                  </div>
                  <div className="relative flex-1">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="phone"
                      value={phoneVal}
                      onChange={handlePhoneChange}
                      placeholder="20 123 4567"
                      className={cn("pl-10 font-mono tracking-widest", phoneVal.length === 9 && "border-blue-500")}
                      required
                    />
                  </div>
                </div>
                <p className="text-[10px] text-muted-foreground italic uppercase tracking-tighter">
                  Enter 9 digits after country code. Anti-Dupe check will apply.
                </p>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
              <Button type="submit" className="w-full h-12 text-lg bg-blue-600 hover:bg-blue-700" disabled={registerMutation.isPending}>
                {registerMutation.isPending ? "Validating Phone ID..." : "Register to Vote"}
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                By registering, you acknowledge that one phone number is limited to one ballot per election.
              </p>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}