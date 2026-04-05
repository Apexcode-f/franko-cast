import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, UserCheck, Search, Database } from 'lucide-react';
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

const voterSchema = z.object({
  id: z.string().min(1, 'Voter ID required'),
  name: z.string().min(1, 'Name required'),
  district: z.string().min(1, 'District required')
});
type VoterForm = z.infer<typeof voterSchema>;

export function AdminVoters() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);
  
  const form = useForm<VoterForm>({
    resolver: zodResolver(voterSchema),
    defaultValues: { id: '', name: '', district: '' }
  });

  useEffect(() => {
    if (isAddOpen) form.reset();
  }, [isAddOpen, form.reset, form]);
  const { data: voters, isLoading } = useQuery({
    queryKey: ['voters'],
    queryFn: () => api<User[]>('/api/voters')
  });
  const addVoterMutation = useMutation({
    mutationFn: (data: Partial<User>) => api<User>('/api/voters', { method: 'POST', body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['voters'] });
      form.reset();
      setIsAddOpen(false);
      toast.success('Voter registered');
    },
    onError: (error: any) => toast.error(error.message || 'Failed to register voter')
  });
  const filteredVoters = voters?.filter(v => 
    v.name.toLowerCase().includes(search.toLowerCase()) || 
    v.district.toLowerCase().includes(search.toLowerCase())
  );
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Voter Registry</h1>
          <p className="text-muted-foreground">Manage the official electoral roll and districts.</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 bg-blue-600 hover:bg-blue-700 text-white">
              <Plus className="h-4 w-4" /> Add Individual Voter
            </Button>
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={form.handleSubmit((data) => addVoterMutation.mutate(data))} className="space-y-6 p-6">
              <DialogHeader>
                <DialogTitle>Register New Voter</DialogTitle>
                <DialogDescription className="text-muted-foreground">Enter the voter ID, full name, and district to register a new voter in the electoral roll.</DialogDescription>
              </DialogHeader>
              <div>
                <Input placeholder="Voter ID (e.g. V-001)" {...form.register('id')} />
                {form.formState.errors.id && (
                  <p className="text-sm text-destructive mt-1">{form.formState.errors.id.message}</p>
                )}
              </div>
              <div>
                <Input placeholder="Full Name" {...form.register('name')} />
                {form.formState.errors.name && (
                  <p className="text-sm text-destructive mt-1">{form.formState.errors.name.message}</p>
                )}
              </div>
              <div>
                <Input placeholder="District Name" {...form.register('district')} />
                {form.formState.errors.district && (
                  <p className="text-sm text-destructive mt-1">{form.formState.errors.district.message}</p>
                )}
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => { form.reset(); setIsAddOpen(false); }}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={!form.formState.isValid || addVoterMutation.isPending}
                >
                  Confirm Registration
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search voters by name or district..." className="pl-10" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Button 
          variant="outline" 
          className="gap-2"
          disabled={isLoading || !filteredVoters?.length}
          onClick={() => {
            if (!filteredVoters?.length) return;
            const headers = ['ID', 'Name', 'District', 'Role'];
            const csvContent = [
              headers,
              ...filteredVoters.map(v => [v.id, v.name, v.district, v.role])
            ].map(row => row.map(field => `"${String(field).replace(/"/g, '""')}"`).join(',')).join('\n');
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = 'voters.csv';
            link.click();
            URL.revokeObjectURL(url);
            toast.success('Voters exported successfully');
          }}
        >
          <Database className="h-4 w-4" /> Export CSV
        </Button>
      </div>
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Voter ID</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>District</TableHead>
              <TableHead>Account Type</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={4} className="text-center py-8">Loading Registry...</TableCell></TableRow>
            ) : filteredVoters?.length === 0 ? (
              <TableRow><TableCell colSpan={4} className="text-center py-8">No matching records found.</TableCell></TableRow>
            ) : (
              filteredVoters?.map(voter => (
                <TableRow key={voter.id}>
                  <TableCell className="font-mono text-xs">{voter.id}</TableCell>
                  <TableCell className="font-medium">{voter.name}</TableCell>
                  <TableCell>{voter.district}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 text-emerald-600">
                      <UserCheck className="h-3 w-3" /> {voter.role}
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