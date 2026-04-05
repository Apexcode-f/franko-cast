import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Edit, Save, X, UserPlus } from 'lucide-react';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import type { Election, Candidate } from '@shared/types';
export function AdminElections() {
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newElection, setNewElection] = useState<Partial<Election>>({
    title: '',
    description: '',
    status: 'draft',
    candidates: []
  });
  const { data: elections, isLoading } = useQuery({
    queryKey: ['elections'],
    queryFn: () => api<Election[]>('/api/elections')
  });
  const createMutation = useMutation({
    mutationFn: (data: Partial<Election>) => api<Election>('/api/elections', { method: 'POST', body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['elections'] });
      setIsCreateOpen(false);
      setNewElection({ title: '', description: '', status: 'draft', candidates: [] });
      toast.success('Election created successfully');
    }
  });
  const deleteMutation = useMutation({
    mutationFn: (id: string) => api(`/api/elections/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['elections'] });
      toast.success('Election deleted');
    }
  });
  const addCandidateToNew = () => {
    const candidate: Candidate = {
      id: crypto.randomUUID(),
      name: '',
      party: '',
      bio: '',
      photoUrl: `https://images.unsplash.com/photo-${Math.floor(Math.random() * 1000)}?auto=format&fit=crop&q=80&w=400`
    };
    setNewElection(prev => ({ ...prev, candidates: [...(prev.candidates || []), candidate] }));
  };
  const updateCandidate = (id: string, field: keyof Candidate, value: string) => {
    setNewElection(prev => ({
      ...prev,
      candidates: prev.candidates?.map(c => c.id === id ? { ...c, [field]: value } : c)
    }));
  };
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Election Management</h1>
          <p className="text-muted-foreground">Configure ballots and voting periods.</p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 bg-blue-600 hover:bg-blue-700 text-white">
              <Plus className="h-4 w-4" /> Create New Election
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Define New Election</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Election Title</label>
                <Input value={newElection.title} onChange={e => setNewElection(p => ({ ...p, title: e.target.value }))} placeholder="2024 General Assembly" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <Textarea value={newElection.description} onChange={e => setNewElection(p => ({ ...p, description: e.target.value }))} placeholder="Brief details about the election..." />
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b pb-2">
                  <h3 className="font-semibold flex items-center gap-2"><UserPlus className="h-4 w-4" /> Candidates</h3>
                  <Button type="button" variant="outline" size="sm" onClick={addCandidateToNew}>Add Candidate</Button>
                </div>
                {newElection.candidates?.map((c, idx) => (
                  <Card key={c.id} className="p-4 bg-muted/30">
                    <div className="grid grid-cols-2 gap-4">
                      <Input placeholder="Full Name" value={c.name} onChange={e => updateCandidate(c.id, 'name', e.target.value)} />
                      <Input placeholder="Party" value={c.party} onChange={e => updateCandidate(c.id, 'party', e.target.value)} />
                      <Textarea className="col-span-2" placeholder="Short Bio" value={c.bio} onChange={e => updateCandidate(c.id, 'bio', e.target.value)} />
                      <Input className="col-span-2" placeholder="Photo URL" value={c.photoUrl} onChange={e => updateCandidate(c.id, 'photoUrl', e.target.value)} />
                    </div>
                  </Card>
                ))}
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
              <Button onClick={() => createMutation.mutate(newElection)}>Save & Publish</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Candidates</TableHead>
              <TableHead>Votes</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={5} className="text-center py-8">Loading...</TableCell></TableRow>
            ) : elections?.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="text-center py-8">No elections created yet.</TableCell></TableRow>
            ) : (
              elections?.map(election => (
                <TableRow key={election.id}>
                  <TableCell className="font-medium">{election.title}</TableCell>
                  <TableCell>
                    <Badge variant={election.status === 'active' ? 'default' : 'secondary'} className={election.status === 'active' ? 'bg-emerald-500' : ''}>
                      {election.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{election.candidates.length}</TableCell>
                  <TableCell>{election.votedUserIds.length}</TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate(election.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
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