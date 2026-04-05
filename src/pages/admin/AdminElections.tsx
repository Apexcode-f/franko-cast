import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Play, CircleStop, UserPlus, Info } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useFieldArray } from 'react-hook-form';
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
import type { Election, Candidate } from '@shared/types';
export function AdminElections() {
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);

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
    defaultValues: {
      title: '',
      description: '',
      targetDistrict: 'National',
      candidates: []
    }
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'candidates'
  });

  const { data: elections, isLoading } = useQuery({
    queryKey: ['elections'],
    queryFn: () => api<Election[]>('/api/elections')
  });

  React.useEffect(() => {
    if (isCreateOpen) form.reset();
  }, [isCreateOpen, form.reset, form]);
  const createMutation = useMutation({
    mutationFn: (data: ElectionFormData) => api<Election>('/api/elections', { method: 'POST', body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['elections'] });
      form.reset();
      setIsCreateOpen(false);
      toast.success('Election created successfully');
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to create election');
    }
  });
  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api(`/api/elections/${id}`, { method: 'PUT', body: JSON.stringify({ status }) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['elections'] });
      toast.success('Election status updated');
    },
    onError: (err: any) => {
      toast.error('Failed to update election status');
    }
  });
  
  const deleteMutation = useMutation({
    mutationFn: (id: string) => api(`/api/elections/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['elections'] });
      toast.success('Election deleted');
    },
    onError: (err: any) => {
      toast.error('Failed to delete election');
    }
  });

  const onSubmit = (data: ElectionFormData) => {
    createMutation.mutate(data);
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
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 p-6 max-h-[70vh] overflow-auto">
              <DialogHeader>
                <DialogTitle>Define New Election</DialogTitle>
                <DialogDescription className="text-muted-foreground">Set up a new election with title, district, description, and candidate details.</DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2 col-span-2 md:col-span-1">
                  <label className="text-sm font-medium">Election Title</label>
                  <Input {...form.register('title')} placeholder="2024 General Assembly" />
                  {form.formState.errors.title && (
                    <p className="text-sm text-destructive mt-1">{form.formState.errors.title.message}</p>
                  )}
                </div>
                <div className="space-y-2 col-span-2 md:col-span-1">
                  <label className="text-sm font-medium">Target District</label>
                  <Input {...form.register('targetDistrict')} placeholder="e.g. District 1 or National" />
                  {form.formState.errors.targetDistrict && (
                    <p className="text-sm text-destructive mt-1">{form.formState.errors.targetDistrict.message}</p>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <Textarea {...form.register('description')} placeholder="Details about the election purpose..." />
                {form.formState.errors.description && (
                  <p className="text-sm text-destructive mt-1">{form.formState.errors.description.message}</p>
                )}
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b pb-2">
                  <h3 className="font-semibold flex items-center gap-2">
                    <UserPlus className="h-4 w-4" /> Candidates ({fields.length})
                  </h3>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      append({
                        id: crypto.randomUUID(),
                        name: '',
                        party: '',
                        bio: '',
                        photoUrl: `https://ui-avatars.com/api/?name=Candidate&size=400&background=6B7280&color=fff`
                      })
                    }
                  >
                    Add Candidate
                  </Button>
                </div>
                {fields.map((field, index) => (
                  <Card key={field.id} className="p-4 bg-muted/30 border-dashed relative">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="absolute top-2 right-2 h-6 w-6 p-0 opacity-70 hover:opacity-100"
                      type="button"
                      onClick={() => remove(index)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                    <div className="grid grid-cols-2 gap-4 pt-4">
                      <div>
                        <Input
                          {...form.register(`candidates.${index}.name`)}
                          placeholder="Full Name"
                        />
                        {form.formState.errors.candidates?.[index]?.name && (
                          <p className="text-sm text-destructive mt-1">
                            {form.formState.errors.candidates[index]?.name?.message}
                          </p>
                        )}
                      </div>
                      <div>
                        <Input
                          {...form.register(`candidates.${index}.party`)}
                          placeholder="Party"
                        />
                        {form.formState.errors.candidates?.[index]?.party && (
                          <p className="text-sm text-destructive mt-1">
                            {form.formState.errors.candidates[index]?.party?.message}
                          </p>
                        )}
                      </div>
                      <div className="col-span-2">
                        <Textarea
                          {...form.register(`candidates.${index}.bio`)}
                          placeholder="Short Bio"
                        />
                      </div>
                      <Input
                        className="col-span-2"
                        {...form.register(`candidates.${index}.photoUrl`)}
                        placeholder="Photo URL (optional)"
                      />
                    </div>
                  </Card>
                ))}
              </div>
              {form.formState.errors.candidates && typeof form.formState.errors.candidates === 'string' ? (
                <p className="text-sm text-destructive mt-2">{form.formState.errors.candidates}</p>
              ) : form.formState.errors.candidates?.message && (
                <p className="text-sm text-destructive mt-2">{form.formState.errors.candidates.message}</p>
              )}
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    form.reset();
                    setIsCreateOpen(false);
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={!form.formState.isValid || createMutation.isPending}>
                  {createMutation.isPending ? 'Saving...' : 'Save Draft'}
                </Button>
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