import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, UserCheck, Search, Database, Phone, Shield } from 'lucide-react';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { User } from '@shared/types';
const GHANA_PHONE_REGEX = /^\+233\d{9}$/;
const voterSchema = z.object({
  name: z.string().min(1, 'Name required'),
  district: z.string().min(1, 'District required'),
  phone: z.string().regex(GHANA_PHONE_REGEX, 'Invalid Ghana format (+233 followed by 9 digits)')
});
type VoterForm = z.infer<typeof voterSchema>;
export function AdminVoters() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const form = useForm<VoterForm>({
    resolver: zodResolver(voterSchema),
    defaultValues: { name: '', district: '', phone: '+233' }
  });
  useEffect(() => {
    if (isAddOpen) form.reset({ name: '', district: '', phone: '+233' });
  }, [isAddOpen, form]);
  const { data: voters, isLoading } = useQuery({
    queryKey: ['voters'],
    queryFn: () => api<User[]>('/api/voters')
  });
  const addVoterMutation = useMutation({
    mutationFn: (data: VoterForm) => api<User>('/api/voters', { method: 'POST', body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['voters'] });
      form.reset();
      setIsAddOpen(false);
      toast.success('Voter registered successfully');
    },
    onError: (error: any) => toast.error(error.message || 'Failed to register voter')
  });
  const filteredVoters = voters?.filter(v =>
    v.name.toLowerCase().includes(search.toLowerCase()) ||
    v.district.toLowerCase().includes(search.toLowerCase()) ||
    v.phone.includes(search)
  );
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10 lg:py-12 space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Electoral Registry</h1>
          <p className="text-muted-foreground">Manage verified voters and prevent electoral duplication.</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 bg-blue-600 hover:bg-blue-700 text-white shadow-lg">
              <Plus className="h-4 w-4" /> Register New Voter
            </Button>
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={form.handleSubmit((data) => addVoterMutation.mutate(data))} className="space-y-6 p-6">
              <DialogHeader>
                <DialogTitle>Voter Registration</DialogTitle>
                <DialogDescription className="text-muted-foreground">
                  The phone number serves as the primary unique identifier for the Ghana Anti-Dupe system.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-1">
                  <Input placeholder="Full Name" {...form.register('name')} />
                  {form.formState.errors.name && <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>}
                </div>
                <div className="space-y-1">
                  <Input placeholder="District Name" {...form.register('district')} />
                  {form.formState.errors.district && <p className="text-xs text-destructive">{form.formState.errors.district.message}</p>}
                </div>
                <div className="space-y-1">
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="+233XXXXXXXXX" {...form.register('phone')} className="pl-10 font-mono" />
                  </div>
                  {form.formState.errors.phone && <p className="text-xs text-destructive">{form.formState.errors.phone.message}</p>}
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={addVoterMutation.isPending}>
                  {addVoterMutation.isPending ? "Validating..." : "Confirm Identity"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search by name, district, or phone number..." className="pl-10" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Button
          variant="outline"
          className="gap-2"
          disabled={isLoading || !filteredVoters?.length}
          onClick={() => {
            if (!filteredVoters?.length) return;
            const headers = ['Voter ID', 'Name', 'District', 'Phone', 'Role'];
            const csvContent = [
              headers,
              ...filteredVoters.map(v => [v.id, v.name, v.district, v.phone, v.role])
            ].map(row => row.map(field => `"${String(field).replace(/"/g, '""')}"`).join(',')).join('\n');
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `ghana-electoral-roll-${new Date().toISOString().split('T')[0]}.csv`;
            link.click();
            URL.revokeObjectURL(url);
            toast.success('Electoral roll exported');
          }}
        >
          <Database className="h-4 w-4" /> Export Roll (CSV)
        </Button>
      </div>
      <Card className="border-none shadow-soft overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead>Phone / ID</TableHead>
              <TableHead>Voter Name</TableHead>
              <TableHead>District</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={4} className="text-center py-12">Synchronizing with Central Registry...</TableCell></TableRow>
            ) : filteredVoters?.length === 0 ? (
              <TableRow><TableCell colSpan={4} className="text-center py-12 text-muted-foreground">No matching voter records.</TableCell></TableRow>
            ) : (
              filteredVoters?.map(voter => (
                <TableRow key={voter.id} className="hover:bg-accent/5 transition-colors">
                  <TableCell className="font-mono text-sm font-semibold">{voter.phone}</TableCell>
                  <TableCell className="font-medium">{voter.name}</TableCell>
                  <TableCell>{voter.district}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5 text-emerald-600 font-medium text-xs bg-emerald-50 dark:bg-emerald-950/20 w-fit px-2 py-1 rounded-full border border-emerald-100">
                      <Shield className="h-3 w-3" /> VERIFIED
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