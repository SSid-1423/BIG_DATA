import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { LabAssignment, PROGRAMMING_LANGUAGES, ProgrammingLanguage } from '@/types/database';
import { useAdmin } from '@/contexts/AdminContext';
import { Plus, Pencil, Trash2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const AdminLabWork = () => {
  const { sessionToken } = useAdmin();
  const [labs, setLabs] = useState<LabAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingLab, setEditingLab] = useState<LabAssignment | null>(null);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    day_number: 1,
    programming_language: 'python' as ProgrammingLanguage,
    code: '',
    expected_output_text: '',
    expected_output_image: '',
  });

  const fetchLabs = async () => {
    const { data, error } = await supabase
      .from('lab_assignments')
      .select('*')
      .order('day_number', { ascending: true });

    if (!error && data) {
      setLabs(data as unknown as LabAssignment[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchLabs();
  }, []);

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      day_number: 1,
      programming_language: 'python',
      code: '',
      expected_output_text: '',
      expected_output_image: '',
    });
    setEditingLab(null);
  };

  const openEditDialog = (lab: LabAssignment) => {
    setEditingLab(lab);
    setFormData({
      title: lab.title,
      description: lab.description || '',
      day_number: lab.day_number,
      programming_language: lab.programming_language,
      code: lab.code || '',
      expected_output_text: lab.expected_output_text || '',
      expected_output_image: lab.expected_output_image || '',
    });
    setDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const action = editingLab ? 'update' : 'create';
      const { data, error } = await supabase.functions.invoke('admin-crud', {
        body: {
          action,
          table: 'lab_assignments',
          data: formData,
          id: editingLab?.id,
          sessionToken,
        },
      });

      if (error) throw error;
      if (!data.success) throw new Error(data.message);

      toast.success(editingLab ? 'Lab assignment updated!' : 'Lab assignment created!');
      setDialogOpen(false);
      resetForm();
      fetchLabs();
    } catch (err: any) {
      toast.error(err.message || 'Failed to save lab assignment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this lab assignment?')) return;

    try {
      const { data, error } = await supabase.functions.invoke('admin-crud', {
        body: { action: 'delete', table: 'lab_assignments', id, sessionToken },
      });

      if (error) throw error;
      if (!data.success) throw new Error(data.message);

      toast.success('Lab assignment deleted!');
      fetchLabs();
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete');
    }
  };

  const handleImageUpload = async (file: File) => {
    const fileName = `${Date.now()}-${file.name}`;
    const { data, error } = await supabase.storage
      .from('lab-images')
      .upload(fileName, file);

    if (error) {
      toast.error('Failed to upload image');
      return;
    }

    const { data: urlData } = supabase.storage
      .from('lab-images')
      .getPublicUrl(fileName);

    setFormData((prev) => ({ ...prev, expected_output_image: urlData.publicUrl }));
    toast.success('Image uploaded!');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Lab Work Management</h1>
          <p className="text-muted-foreground mt-1">Create and manage lab assignments</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add Lab Assignment
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingLab ? 'Edit Lab Assignment' : 'Create Lab Assignment'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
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
                  <Label htmlFor="day">Day Number *</Label>
                  <Input
                    id="day"
                    type="number"
                    min="1"
                    value={formData.day_number}
                    onChange={(e) => setFormData((p) => ({ ...p, day_number: parseInt(e.target.value) || 1 }))}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="language">Programming Language *</Label>
                <Select
                  value={formData.programming_language}
                  onValueChange={(v: ProgrammingLanguage) => setFormData((p) => ({ ...p, programming_language: v }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PROGRAMMING_LANGUAGES.map((lang) => (
                      <SelectItem key={lang.value} value={lang.value}>
                        {lang.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
                  rows={2}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="code">Code</Label>
                <Textarea
                  id="code"
                  value={formData.code}
                  onChange={(e) => setFormData((p) => ({ ...p, code: e.target.value }))}
                  rows={8}
                  className="font-mono text-sm"
                  placeholder="Paste your code here..."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="output_text">Expected Output (Text)</Label>
                <Textarea
                  id="output_text"
                  value={formData.expected_output_text}
                  onChange={(e) => setFormData((p) => ({ ...p, expected_output_text: e.target.value }))}
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label>Expected Output (Image)</Label>
                <div className="flex gap-4 items-start">
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0])}
                  />
                  {formData.expected_output_image && (
                    <img
                      src={formData.expected_output_image}
                      alt="Preview"
                      className="w-20 h-20 object-cover rounded border"
                    />
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  {editingLab ? 'Update' : 'Create'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Lab List */}
      {loading ? (
        <div className="text-center py-8 text-muted-foreground">Loading...</div>
      ) : labs.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No lab assignments yet. Click "Add Lab Assignment" to create one.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {labs.map((lab) => (
            <Card key={lab.id}>
              <CardHeader className="flex flex-row items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-medium bg-primary/10 text-primary px-2 py-1 rounded">
                      Day {lab.day_number}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {PROGRAMMING_LANGUAGES.find((l) => l.value === lab.programming_language)?.label}
                    </span>
                  </div>
                  <CardTitle className="text-lg">{lab.title}</CardTitle>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => openEditDialog(lab)}>
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => handleDelete(lab.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>
              {lab.description && (
                <CardContent>
                  <p className="text-sm text-muted-foreground">{lab.description}</p>
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminLabWork;
