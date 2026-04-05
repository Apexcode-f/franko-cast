import React, { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Play, CircleStop, UserPlus, Link as LinkIcon, Copy, Share2 } from 'lucide-react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import type { Election } from '@shared/types';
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
      toast.success('Election created successfully');
    }
  });
  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api(`/api/elections/${id}`, { method: 'PUT', body: JSON.stringify({ status }) }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['elections'] });
      if (variables.status === 'active') {
        const url = `${window.location.origin}/public/election/${variables.id}`;
        copyToClipboard(url, 'Election live! Public link copied to clipboard.');
      } else {
        toast.success('Election status updated');
      }
    }
  });
  const deleteMutation = useMutation({
    mutationFn: (id: string) => api(`/api/elections/${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['elections'] }),
  });

  const copyToClipboard = useCallback(async (text: string, successMsg: string) => {
    try {
      await navigator.clipboard?.writeText(text);
      toast.success(successMsg);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.left = '-9999px';
      textarea.style.top = '-9999px';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      const successful = document.execCommand('copy');
      document.body.removeChild(textarea);
      if (successful) {
        toast.success(successMsg);
      } else {
        toast.error('Failed to copy the link');
      }
    }
  }, []);
  const copyLink = useCallback((id: string) => {
    const url = `${window.location.origin}/public/election/${id}`;
    copyToClipboard(url, 'Public link copied to clipboard');
  }, [copyToClipboard]);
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
            <form onSubmit={form.handleSubmit(data => createMutation.mutate(data))} className="space-y-6 p-6">
              <DialogHeader>
                <DialogTitle>Define New Election</DialogTitle>
                <DialogDescription>Set up a new election with title, district, and candidates.</DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-4">
                <Input {...form.register('title')} placeholder="Election Title" />
                <Input {...form.register('targetDistrict')} placeholder="Target District" />
              </div>
              <Textarea {...form.register('description')} placeholder="Description" />
              <div className="space-y-4">
                <Button type="button" variant="outline" size="sm" onClick={() => append({ id: crypto.randomUUID(), name: '', party: '', bio: '', photoUrl: '' })}>
                  Add Candidate
                </Button>
                {fields.map((field, index) => (
                  <Card key={field.id} className="p-4 relative">
                    <Button variant="ghost" size="sm" className="absolute top-2 right-2" type="button" onClick={() => remove(index)}>
                      <Trash2 className="h-3 w-3" />
                    </Button>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      <Input {...form.register(`candidates.${index}.name`)} placeholder="Name" />
                      <Input {...form.register(`candidates.${index}.party`)} placeholder="Party" />
                    </div>
                  </Card>
                ))}
              </div>
              <DialogFooter>
                <Button type="submit">Save Draft</Button>
              </DialogFooter>
            </form>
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
              <TableHead>Public Link</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {elections?.map(election => (
              <TableRow key={election.id}>
                <TableCell className="font-medium">{election.title}</TableCell>
                <TableCell><Badge variant="outline">{election.targetDistrict}</Badge></TableCell>
                <TableCell>
                  <Badge variant={election.status === 'active' ? 'default' : 'secondary'}>
                    {election.status.toUpperCase()}
                  </Badge>
                </TableCell>
                <TableCell>
                  {(() => {
                    const url = `${window.location.origin}/public/election/${election.id}`;
                    return (
                      <div className="flex items-center gap-2">
                        <Input 
                          readOnly 
                          value={url} 
                          className="flex-1 text-xs font-mono min-w-0 px-2 py-1 h-8 bg-background border-muted data-[state=focused]:bg-accent" 
                          title={url} 
                        />
                        <Button size="sm" variant="ghost" className="h-8 w-8 p-0 shrink-0" onClick={() => copyLink(election.id)}>
                          <Copy className="h-3 w-3" />
                        </Button>
                        {election.status === 'active' && (
                          <Button size="sm" variant="ghost" className="h-8 w-8 p-0 shrink-0" onClick={() => setShareElection(election)}>
                            <Share2 className="h-3 w-3" />
                          </Button>
                        )}
                      </div>
                    );
                  })()}
                </TableCell>
                <TableCell className="text-right flex items-center justify-end gap-2">
                  {election.status === 'draft' && (
                    <Button size="sm" variant="outline" className="text-emerald-600" onClick={() => statusMutation.mutate({ id: election.id, status: 'active' })}>
                      <Play className="h-3 w-3 mr-1" /> Start
                    </Button>
                  )}
                  {election.status === 'active' && (
                    <Button size="sm" variant="outline" className="text-orange-600" onClick={() => statusMutation.mutate({ id: election.id, status: 'closed' })}>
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
      <Dialog open={!!shareElection} onOpenChange={() => setShareElection(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Share Public Election</DialogTitle>
            <DialogDescription>Use this QR code or link to onboard anonymous voters.</DialogDescription>
          </DialogHeader>
          {shareElection && (
            <div className="flex flex-col items-center gap-6 py-4">
              <div className="bg-white p-4 rounded-xl shadow-inner border">
                <img 
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(`${window.location.origin}/public/election/${shareElection.id}`)}`} 
                  alt="QR Code" 
                  className="w-40 h-40"
                />
              </div>
              <div className="w-full space-y-2">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest text-center">Public URL</p>
                <div className="flex gap-2">
                  <Input readOnly value={`${window.location.origin}/public/election/${shareElection.id}`} className="text-xs" />
                  <Button size="icon" onClick={() => copyLink(shareElection.id)}><Copy className="h-4 w-4" /></Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}