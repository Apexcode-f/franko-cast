import React, { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Play, CircleStop, Link as LinkIcon, Copy, Share2, MoreVertical, MapPin, Gavel } from 'lucide-react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';
import type { Election } from '@shared/types';
import { cn } from '@/lib/utils';
import { SEO } from '@/components/SEO';
export function AdminElections() {
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [shareElection, setShareElection] = useState<Election | null>(null);
  const electionSchema = z.object({
    title: z.string().min(1, 'Title required'),
    description: z.string().min(10, 'Description too short'),
    targetDistrict: z.string().min(1, 'District required'),
    candidates: z.array(z.object({
      id: z.string(),
      name: z.string().min(1, 'Name required'),
      party: z.string().min(1, 'Party required'),
      bio: z.string(),
      photoUrl: z.string().optional()
    })).min(1, 'At least one candidate required')
  });
  type ElectionFormData = z.infer<typeof electionSchema>;
  const form = useForm<ElectionFormData>({
    resolver: zodResolver(electionSchema),
    defaultValues: { title: '', description: '', targetDistrict: 'National', candidates: [] }
  });
  const { fields, append, remove } = useFieldArray({ control: form.control, name: 'candidates' });
  const { data: elections, isLoading } = useQuery({
    queryKey: ['elections'],
    queryFn: () => api<Election[]>('/api/elections')
  });
  const createMutation = useMutation({
    mutationFn: (data: ElectionFormData) => api<Election>('/api/elections', { method: 'POST', body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['elections'] });
      setIsCreateOpen(false);
      form.reset();
      toast.success('Election created successfully');
    }
  });
  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api(`/api/elections/${id}`, { method: 'PUT', body: JSON.stringify({ status }) }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['elections'] });
      toast.success(`Election is now ${variables.status}`);
    }
  });
  const deleteMutation = useMutation({
    mutationFn: (id: string) => api(`/api/elections/${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['elections'] }),
  });
  const copyLink = useCallback((id: string) => {
    const url = `${window.location.origin}/public/election/${id}`;
    navigator.clipboard.writeText(url);
    toast.success('Public link copied to clipboard');
  }, []);
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-8">
      <SEO title="Election Management" noindex={true} />
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-display font-bold tracking-tight text-foreground">Election Management</h1>
          <p className="text-muted-foreground">Configure ballots and manage election lifecycles.</p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="w-full md:w-auto h-12 md:h-11 gap-2 bg-blue-600 hover:bg-blue-700 text-white shadow-lg">
              <Plus className="h-5 w-5" /> Create New Election
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-0">
            <form onSubmit={form.handleSubmit(data => createMutation.mutate(data))} className="space-y-6 p-6">
              <DialogHeader>
                <DialogTitle className="text-2xl">Define New Election</DialogTitle>
                <DialogDescription>Set up a new election with title, district, and candidates.</DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Election Title</label>
                  <Input {...form.register('title')} placeholder="e.g. Presidential 2024" className="h-12" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Target District</label>
                  <Input {...form.register('targetDistrict')} placeholder="National or specific district" className="h-12" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <Textarea {...form.register('description')} placeholder="Provide context for voters" className="min-h-[100px]" />
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold">Candidates</h3>
                  <Button type="button" variant="outline" size="sm" onClick={() => append({ id: crypto.randomUUID(), name: '', party: '', bio: '', photoUrl: '' })}>
                    <Plus className="h-4 w-4 mr-1" /> Add Candidate
                  </Button>
                </div>
                {fields.map((field, index) => (
                  <Card key={field.id} className="p-4 relative bg-muted/30">
                    <Button variant="ghost" size="icon" className="absolute top-2 right-2 text-destructive" type="button" onClick={() => remove(index)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                      <Input {...form.register(`candidates.${index}.name`)} placeholder="Full Name" className="h-10" />
                      <Input {...form.register(`candidates.${index}.party`)} placeholder="Political Party" className="h-10" />
                    </div>
                  </Card>
                ))}
              </div>
              <DialogFooter className="gap-3">
                <Button type="button" variant="ghost" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
                <Button type="submit" className="h-12 px-8 bg-blue-600" disabled={createMutation.isPending}>
                  {createMutation.isPending ? "Creating..." : "Save Draft Election"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      {/* Desktop Table View */}
      <div className="hidden md:block">
        <Card className="border-none shadow-soft overflow-hidden">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>District</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {elections?.map(election => (
                <TableRow key={election.id}>
                  <TableCell className="font-medium">{election.title}</TableCell>
                  <TableCell><Badge variant="outline" className="bg-background">{election.targetDistrict}</Badge></TableCell>
                  <TableCell>
                    <Badge variant={election.status === 'active' ? 'default' : 'secondary'} className={cn(election.status === 'active' && "bg-emerald-600")}>
                      {election.status.toUpperCase()}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right flex items-center justify-end gap-2">
                    <Button size="sm" variant="ghost" onClick={() => copyLink(election.id)} title="Copy Link"><LinkIcon className="h-4 w-4" /></Button>
                    {election.status === 'draft' && (
                      <Button size="sm" variant="outline" className="text-emerald-600 border-emerald-200 hover:bg-emerald-50" onClick={() => statusMutation.mutate({ id: election.id, status: 'active' })}>
                        <Play className="h-3 w-3 mr-1" /> Start
                      </Button>
                    )}
                    {election.status === 'active' && (
                      <Button size="sm" variant="outline" className="text-orange-600 border-orange-200 hover:bg-orange-50" onClick={() => statusMutation.mutate({ id: election.id, status: 'closed' })}>
                        <CircleStop className="h-3 w-3 mr-1" /> Close
                      </Button>
                    )}
                    <Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate(election.id)} className="hover:text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </div>
      {/* Mobile Card View */}
      <div className="md:hidden space-y-4">
        {isLoading ? (
          [1, 2, 3].map(i => <div key={i} className="h-40 bg-muted animate-pulse rounded-2xl" />)
        ) : elections?.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground bg-muted/20 rounded-2xl border-2 border-dashed">No elections created yet.</div>
        ) : (
          elections?.map(election => (
            <Card key={election.id} className="rounded-2xl border-none shadow-soft overflow-hidden">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <CardTitle className="text-lg font-bold">{election.title}</CardTitle>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <MapPin className="h-3 w-3" /> {election.targetDistrict}
                    </div>
                  </div>
                  <Badge variant={election.status === 'active' ? 'default' : 'secondary'} className={cn(election.status === 'active' && "bg-emerald-600")}>
                    {election.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardFooter className="bg-muted/30 pt-4 flex gap-2">
                <Button className="flex-1 h-12 bg-blue-600" onClick={() => copyLink(election.id)}>
                  <Copy className="h-4 w-4 mr-2" /> Link
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="icon" className="h-12 w-12"><MoreVertical className="h-5 w-5" /></Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    {election.status === 'draft' && (
                      <DropdownMenuItem className="text-emerald-600 font-medium" onClick={() => statusMutation.mutate({ id: election.id, status: 'active' })}>
                        <Play className="h-4 w-4 mr-2" /> Start Election
                      </DropdownMenuItem>
                    )}
                    {election.status === 'active' && (
                      <DropdownMenuItem className="text-orange-600 font-medium" onClick={() => statusMutation.mutate({ id: election.id, status: 'closed' })}>
                        <CircleStop className="h-4 w-4 mr-2" /> Close Election
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem className="text-destructive font-medium" onClick={() => deleteMutation.mutate(election.id)}>
                      <Trash2 className="h-4 w-4 mr-2" /> Delete Permanent
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </CardFooter>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}