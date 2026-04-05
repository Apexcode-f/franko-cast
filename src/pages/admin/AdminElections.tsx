import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Play, CircleStop, UserPlus, Info } from 'lucide-react';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import type { Election, Candidate } from '@shared/types';
export function AdminElections() {
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newElection, setNewElection] = useState<Partial<Election>>({
    title: '',
    description: '',
    targetDistrict: 'National',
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
      setNewElection({ title: '', description: '', targetDistrict: 'National', status: 'draft', candidates: [] });
      toast.success('Election created successfully');
    }
  });
  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => 
      api(`/api/elections/${id}`, { method: 'PUT', body: JSON.stringify({ status }) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['elections'] });
      toast.success('Election status updated');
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10 lg:py-12 space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Election Management</h1>
          <p className="text-muted-foreground">Configure ballots and manage election lifecycles.</p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 bg-blue-600 hover:bg-blue-700 text-white shadow-lg">
              <Plus className="h-4 w-4" /> Create New Election
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Define New Election</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2 col-span-2 md:col-span-1">
                  <label className="text-sm font-medium">Election Title</label>
                  <Input value={newElection.title} onChange={e => setNewElection(p => ({ ...p, title: e.target.value }))} placeholder="2024 General Assembly" />
                </div>
                <div className="space-y-2 col-span-2 md:col-span-1">
                  <label className="text-sm font-medium">Target District</label>
                  <Input value={newElection.targetDistrict} onChange={e => setNewElection(p => ({ ...p, targetDistrict: e.target.value }))} placeholder="e.g. District 1 or National" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <Textarea value={newElection.description} onChange={e => setNewElection(p => ({ ...p, description: e.target.value }))} placeholder="Details about the election purpose..." />
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b pb-2">
                  <h3 className="font-semibold flex items-center gap-2"><UserPlus className="h-4 w-4" /> Candidates</h3>
                  <Button type="button" variant="outline" size="sm" onClick={addCandidateToNew}>Add Candidate</Button>
                </div>
                {newElection.candidates?.map((c) => (
                  <Card key={c.id} className="p-4 bg-muted/30 border-dashed">
                    <div className="grid grid-cols-2 gap-4">
                      <Input placeholder="Full Name" value={c.name} onChange={e => updateCandidate(c.id, 'name', e.target.value)} />
                      <Input placeholder="Party" value={c.party} onChange={e => updateCandidate(c.id, 'party', e.target.value)} />
                      <Textarea className="col-span-2" placeholder="Short Bio" value={c.bio} onChange={e => updateCandidate(c.id, 'bio', e.target.value)} />
                    </div>
                  </Card>
                ))}
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
              <Button onClick={() => createMutation.mutate(newElection)} disabled={createMutation.isPending}>
                {createMutation.isPending ? 'Saving...' : 'Save Draft'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      <Card className="border-none shadow-soft overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>District</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Voters</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={5} className="text-center py-12 text-muted-foreground">Loading Elections...</TableCell></TableRow>
            ) : elections?.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="text-center py-12 text-muted-foreground">No elections created yet.</TableCell></TableRow>
            ) : (
              elections?.map(election => (
                <TableRow key={election.id} className="hover:bg-muted/30 transition-colors">
                  <TableCell className="font-medium">{election.title}</TableCell>
                  <TableCell><Badge variant="outline">{election.targetDistrict}</Badge></TableCell>
                  <TableCell>
                    <Badge 
                      variant={election.status === 'active' ? 'default' : election.status === 'closed' ? 'destructive' : 'secondary'}
                      className={election.status === 'active' ? 'bg-emerald-500' : ''}
                    >
                      {election.status.toUpperCase()}
                    </Badge>
                  </TableCell>
                  <TableCell>{election.votedUserIds.length}</TableCell>
                  <TableCell className="text-right flex items-center justify-end gap-2">
                    {election.status === 'draft' && (
                      <Button size="sm" variant="outline" className="gap-1 border-emerald-200 text-emerald-600 hover:bg-emerald-50" onClick={() => statusMutation.mutate({ id: election.id, status: 'active' })}>
                        <Play className="h-3 w-3" /> Start
                      </Button>
                    )}
                    {election.status === 'active' && (
                      <Button size="sm" variant="outline" className="gap-1 border-orange-200 text-orange-600 hover:bg-orange-50" onClick={() => statusMutation.mutate({ id: election.id, status: 'closed' })}>
                        <CircleStop className="h-3 w-3" /> Close
                      </Button>
                    )}
                    <Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate(election.id)} className="text-muted-foreground hover:text-destructive transition-colors">
                      <Trash2 className="h-4 w-4" />
                    </Button>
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