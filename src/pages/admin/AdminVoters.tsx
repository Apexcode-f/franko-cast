import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, UserCheck, Search, Database } from 'lucide-react';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { toast } from 'sonner';
import type { User } from '@shared/types';
export function AdminVoters() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newVoter, setNewVoter] = useState({ name: '', district: '', id: '' });
  const { data: voters, isLoading } = useQuery({
    queryKey: ['voters'],
    queryFn: () => api<User[]>('/api/voters')
  });
  const addVoterMutation = useMutation({
    mutationFn: (data: Partial<User>) => api<User>('/api/voters', { method: 'POST', body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['voters'] });
      setIsAddOpen(false);
      setNewVoter({ name: '', district: '', id: '' });
      toast.success('Voter registered');
    }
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
            <DialogHeader>
              <DialogTitle>Register New Voter</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <Input placeholder="Voter ID (e.g. V-001)" value={newVoter.id} onChange={e => setNewVoter(p => ({ ...p, id: e.target.value }))} />
              <Input placeholder="Full Name" value={newVoter.name} onChange={e => setNewVoter(p => ({ ...p, name: e.target.value }))} />
              <Input placeholder="District Name" value={newVoter.district} onChange={e => setNewVoter(p => ({ ...p, district: e.target.value }))} />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddOpen(false)}>Cancel</Button>
              <Button onClick={() => addVoterMutation.mutate(newVoter)}>Confirm Registration</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search voters by name or district..." className="pl-10" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Button variant="outline" className="gap-2"><Database className="h-4 w-4" /> Export CSV</Button>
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