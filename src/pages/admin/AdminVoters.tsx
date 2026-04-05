import React, { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, UserCheck, Search, Database, Phone, Shield, Loader2 } from 'lucide-react';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { User } from '@shared/types';
import { cn } from '@/lib/utils';
const voterSchema = z.object({
  name: z.string().min(1, 'Full name is required'),
  district: z.string().min(1, 'District is required'),
  phoneRaw: z.string().length(9, 'Phone number must be exactly 9 digits')
});
type VoterForm = z.infer<typeof voterSchema>;
export function AdminVoters() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const form = useForm<VoterForm>({
    resolver: zodResolver(voterSchema),
    defaultValues: { name: '', district: '', phoneRaw: '' }
  });
  useEffect(() => {
    if (isAddOpen) {
      form.reset({ name: '', district: '', phoneRaw: '' });
    }
  }, [isAddOpen, form]);
  const { data: voters, isLoading } = useQuery({
    queryKey: ['voters'],
    queryFn: () => api<User[]>('/api/voters')
  });
  const addVoterMutation = useMutation({
    mutationFn: (data: VoterForm) => {
      const payload = {
        name: data.name,
        district: data.district,
        phone: `+233${data.phoneRaw}`
      };
      return api<User>('/api/voters', { method: 'POST', body: JSON.stringify(payload) });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['voters'] });
      setIsAddOpen(false);
      toast.success('Voter added to registry');
    },
    onError: (error: any) => toast.error(error.message || 'Identity verification failed')
  });
  const handlePhoneChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '').slice(0, 9);
    form.setValue('phoneRaw', val, { shouldValidate: true });
  }, [form]);
  const exportVoters = () => {
    if (!voters?.length) return;
    try {
      const headers = ['Identity ID', 'Full Name', 'District', 'Verified Phone'];
      const csvContent = [
        headers,
        ...voters.map(v => [v.id, v.name, v.district, v.phone])
      ].map(row => row.map(field => `"${String(field).replace(/"/g, '""')}"`).join(',')).join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `civic-cast-registry-${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('Electoral roll exported');
    } catch (e) {
      toast.error('Failed to export registry');
    }
  };
  const filteredVoters = voters?.filter(v =>
    v.name.toLowerCase().includes(search.toLowerCase()) ||
    v.district.toLowerCase().includes(search.toLowerCase()) ||
    v.phone.includes(search)
  );
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10 lg:py-12 space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">Electoral Registry</h1>
          <p className="text-muted-foreground">Verification and management of the verified voter roll.</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 bg-blue-600 hover:bg-blue-700 text-white shadow-lg h-11">
              <Plus className="h-4 w-4" /> Register New Identity
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <form onSubmit={form.handleSubmit((data) => addVoterMutation.mutate(data))} className="space-y-6">
              <DialogHeader>
                <DialogTitle>Voter Registration</DialogTitle>
                <DialogDescription>
                  Register a new voter identity. The phone number acts as a unique cryptographic key for the Anti-Dupe system.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Legal Name</Label>
                  <Input id="name" placeholder="John Mensah" {...form.register('name')} />
                  {form.formState.errors.name && <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="district">District</Label>
                  <Input id="district" placeholder="Accra Central" {...form.register('district')} />
                  {form.formState.errors.district && <p className="text-xs text-destructive">{form.formState.errors.district.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Verified Ghana Phone Number</Label>
                  <div className="flex gap-2">
                    <div className="flex items-center px-3 rounded-md bg-muted border border-input text-sm font-mono font-bold select-none">
                      +233
                    </div>
                    <div className="relative flex-1">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                      <Input
                        id="phone"
                        placeholder="201234567"
                        className={cn("pl-10 font-mono", form.watch('phoneRaw').length === 9 && "border-blue-500 ring-1 ring-blue-500/20")}
                        value={form.watch('phoneRaw')}
                        onChange={handlePhoneChange}
                      />
                    </div>
                  </div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-tight italic">Enter 9 digits after the country code</p>
                  {form.formState.errors.phoneRaw && <p className="text-xs text-destructive">{form.formState.errors.phoneRaw.message}</p>}
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="ghost" onClick={() => setIsAddOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={addVoterMutation.isPending} className="bg-blue-600 hover:bg-blue-700 min-w-[120px]">
                  {addVoterMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Verify Identity"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <div className="flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search registry by name, district, or phone..." 
            className="pl-10 h-11" 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
          />
        </div>
        <Button
          variant="outline"
          className="gap-2 h-11 w-full md:w-auto"
          disabled={isLoading || !voters?.length}
          onClick={exportVoters}
        >
          <Database className="h-4 w-4" /> Export CSV
        </Button>
      </div>
      <Card className="border-none shadow-soft overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="w-[200px]">Identity (Phone)</TableHead>
              <TableHead>Voter Name</TableHead>
              <TableHead>District</TableHead>
              <TableHead className="text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-24">
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    <Loader2 className="h-8 w-8 animate-spin" />
                    <span className="text-sm font-medium">Synchronizing Registry...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : filteredVoters?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-24 text-muted-foreground">
                  No records found matching your search.
                </TableCell>
              </TableRow>
            ) : (
              filteredVoters?.map(voter => (
                <TableRow key={voter.id} className="group hover:bg-accent/5 transition-colors">
                  <TableCell className="font-mono text-sm font-bold text-blue-600 dark:text-blue-400">
                    {voter.phone}
                  </TableCell>
                  <TableCell className="font-medium">{voter.name}</TableCell>
                  <TableCell>{voter.district}</TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center gap-1.5 text-emerald-600 font-bold text-[10px] bg-emerald-50 dark:bg-emerald-950/20 px-2.5 py-1 rounded-full border border-emerald-100 uppercase tracking-widest">
                      <Shield className="h-3 w-3" /> Verified
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}