import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { Note, Pyq } from '@/types/database';
import { useAdmin } from '@/contexts/AdminContext';
import { Plus, Pencil, Trash2, Loader2, FileText } from 'lucide-react';
import { toast } from 'sonner';

const AdminNotesPyqs = () => {
  const { sessionToken } = useAdmin();
  const [notes, setNotes] = useState<Note[]>([]);
  const [pyqs, setPyqs] = useState<Pyq[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState<'notes' | 'pyqs'>('notes');
  const [editingItem, setEditingItem] = useState<Note | Pyq | null>(null);
  const [dialogType, setDialogType] = useState<'note' | 'pyq'>('note');
  
  const [formData, setFormData] = useState({
    title: '',
    file_url: '',
    file_name: '',
  });

  const fetchData = async () => {
    const [notesRes, pyqsRes] = await Promise.all([
      supabase.from('notes').select('*').order('created_at', { ascending: false }),
      supabase.from('pyqs').select('*').order('created_at', { ascending: false }),
    ]);

    if (notesRes.data) setNotes(notesRes.data as unknown as Note[]);
    if (pyqsRes.data) setPyqs(pyqsRes.data as unknown as Pyq[]);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const resetForm = () => {
    setFormData({ title: '', file_url: '', file_name: '' });
    setEditingItem(null);
  };

  const openAddDialog = (type: 'note' | 'pyq') => {
    setDialogType(type);
    resetForm();
    setDialogOpen(true);
  };

  const openEditDialog = (item: Note | Pyq, type: 'note' | 'pyq') => {
    setDialogType(type);
    setEditingItem(item);
    setFormData({
      title: item.title,
      file_url: item.file_url,
      file_name: item.file_name || '',
    });
    setDialogOpen(true);
  };

  const handleFileUpload = async (file: File) => {
    const bucket = dialogType === 'note' ? 'notes-files' : 'pyq-files';
    const fileName = `${Date.now()}-${file.name}`;
    
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(fileName, file);

    if (error) {
      toast.error('Failed to upload file');
      return;
    }

    const { data: urlData } = supabase.storage
      .from(bucket)
      .getPublicUrl(fileName);

    setFormData((prev) => ({ 
      ...prev, 
      file_url: urlData.publicUrl,
      file_name: file.name 
    }));
    toast.success('File uploaded!');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const table = dialogType === 'note' ? 'notes' : 'pyqs';

    try {
      const action = editingItem ? 'update' : 'create';
      const { data, error } = await supabase.functions.invoke('admin-crud', {
        body: {
          action,
          table,
          data: formData,
          id: editingItem?.id,
          sessionToken,
        },
      });

      if (error) throw error;
      if (!data.success) throw new Error(data.message);

      toast.success(editingItem ? 'Updated successfully!' : 'Created successfully!');
      setDialogOpen(false);
      resetForm();
      fetchData();
    } catch (err: any) {
      toast.error(err.message || 'Failed to save');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string, type: 'note' | 'pyq') => {
    if (!confirm('Are you sure you want to delete this item?')) return;

    const table = type === 'note' ? 'notes' : 'pyqs';

    try {
      const { data, error } = await supabase.functions.invoke('admin-crud', {
        body: { action: 'delete', table, id, sessionToken },
      });

      if (error) throw error;
      if (!data.success) throw new Error(data.message);

      toast.success('Deleted successfully!');
      fetchData();
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete');
    }
  };

  const ItemCard = ({ item, type }: { item: Note | Pyq; type: 'note' | 'pyq' }) => (
    <Card>
      <CardContent className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <div className={`p-2 rounded-lg ${type === 'note' ? 'bg-emerald-100' : 'bg-amber-100'}`}>
            <FileText className={`w-4 h-4 ${type === 'note' ? 'text-emerald-600' : 'text-amber-600'}`} />
          </div>
          <div className="min-w-0">
            <h4 className="font-medium text-foreground truncate">{item.title}</h4>
            {item.file_name && (
              <p className="text-sm text-muted-foreground truncate">{item.file_name}</p>
            )}
          </div>
        </div>
        <div className="flex gap-2 shrink-0">
          <Button size="sm" variant="outline" onClick={() => openEditDialog(item, type)}>
            <Pencil className="w-4 h-4" />
          </Button>
          <Button size="sm" variant="destructive" onClick={() => handleDelete(item.id, type)}>
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Notes & PYQs Management</h1>
        <p className="text-muted-foreground mt-1">Upload and manage study materials</p>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'notes' | 'pyqs')}>
        <div className="flex items-center justify-between mb-4">
          <TabsList>
            <TabsTrigger value="notes">Notes ({notes.length})</TabsTrigger>
            <TabsTrigger value="pyqs">PYQs ({pyqs.length})</TabsTrigger>
          </TabsList>
          
          <Dialog open={dialogOpen} onOpenChange={(open) => {
            setDialogOpen(open);
            if (!open) resetForm();
          }}>
            <DialogTrigger asChild>
              <Button onClick={() => openAddDialog(activeTab === 'notes' ? 'note' : 'pyq')}>
                <Plus className="w-4 h-4 mr-2" />
                Add {activeTab === 'notes' ? 'Note' : 'PYQ'}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {editingItem ? 'Edit' : 'Add'} {dialogType === 'note' ? 'Note' : 'PYQ'}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Title *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label>File *</Label>
                  <Input
                    type="file"
                    accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx"
                    onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
                  />
                  {formData.file_name && (
                    <p className="text-sm text-muted-foreground">
                      Selected: {formData.file_name}
                    </p>
                  )}
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={submitting || !formData.file_url}>
                    {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    {editingItem ? 'Update' : 'Create'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <TabsContent value="notes" className="space-y-4">
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading...</div>
          ) : notes.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                No notes yet. Click "Add Note" to upload one.
              </CardContent>
            </Card>
          ) : (
            notes.map((note) => <ItemCard key={note.id} item={note} type="note" />)
          )}
        </TabsContent>

        <TabsContent value="pyqs" className="space-y-4">
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading...</div>
          ) : pyqs.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                No PYQs yet. Click "Add PYQ" to upload one.
              </CardContent>
            </Card>
          ) : (
            pyqs.map((pyq) => <ItemCard key={pyq.id} item={pyq} type="pyq" />)
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminNotesPyqs;
