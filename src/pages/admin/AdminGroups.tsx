import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { StudentGroup, WORK_TYPES, WorkType } from '@/types/database';
import { useAdmin } from '@/contexts/AdminContext';
import { Plus, Pencil, Trash2, Loader2, User } from 'lucide-react';
import { toast } from 'sonner';

const AdminGroups = () => {
  const { sessionToken } = useAdmin();
  const [groups, setGroups] = useState<StudentGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingGroup, setEditingGroup] = useState<StudentGroup | null>(null);
  
  const [formData, setFormData] = useState({
    student1_name: '',
    student1_photo: '',
    student2_name: '',
    student2_photo: '',
    assigned_topic: '',
    work_type: 'text' as WorkType,
    work_content: '',
    research_work: '',
  });

  const fetchGroups = async () => {
    const { data, error } = await supabase
      .from('student_groups')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setGroups(data as unknown as StudentGroup[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  const resetForm = () => {
    setFormData({
      student1_name: '',
      student1_photo: '',
      student2_name: '',
      student2_photo: '',
      assigned_topic: '',
      work_type: 'text',
      work_content: '',
      research_work: '',
    });
    setEditingGroup(null);
  };

  const openEditDialog = (group: StudentGroup) => {
    setEditingGroup(group);
    setFormData({
      student1_name: group.student1_name,
      student1_photo: group.student1_photo || '',
      student2_name: group.student2_name,
      student2_photo: group.student2_photo || '',
      assigned_topic: group.assigned_topic,
      work_type: group.work_type,
      work_content: group.work_content || '',
      research_work: group.research_work || '',
    });
    setDialogOpen(true);
  };

  const handlePhotoUpload = async (file: File, studentNumber: 1 | 2) => {
    const fileName = `${Date.now()}-${file.name}`;
    
    const { data, error } = await supabase.storage
      .from('student-photos')
      .upload(fileName, file);

    if (error) {
      toast.error('Failed to upload photo');
      return;
    }

    const { data: urlData } = supabase.storage
      .from('student-photos')
      .getPublicUrl(fileName);

    if (studentNumber === 1) {
      setFormData((prev) => ({ ...prev, student1_photo: urlData.publicUrl }));
    } else {
      setFormData((prev) => ({ ...prev, student2_photo: urlData.publicUrl }));
    }
    toast.success('Photo uploaded!');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const action = editingGroup ? 'update' : 'create';
      const { data, error } = await supabase.functions.invoke('admin-crud', {
        body: {
          action,
          table: 'student_groups',
          data: formData,
          id: editingGroup?.id,
          sessionToken,
        },
      });

      if (error) throw error;
      if (!data.success) throw new Error(data.message);

      toast.success(editingGroup ? 'Group updated!' : 'Group created!');
      setDialogOpen(false);
      resetForm();
      fetchGroups();
    } catch (err: any) {
      toast.error(err.message || 'Failed to save group');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this group?')) return;

    try {
      const { data, error } = await supabase.functions.invoke('admin-crud', {
        body: { action: 'delete', table: 'student_groups', id, sessionToken },
      });

      if (error) throw error;
      if (!data.success) throw new Error(data.message);

      toast.success('Group deleted!');
      fetchGroups();
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Groups Management</h1>
          <p className="text-muted-foreground mt-1">Create and manage student groups</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add Group
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingGroup ? 'Edit Group' : 'Create Group'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Student 1 */}
              <div className="p-4 bg-muted/50 rounded-lg space-y-3">
                <h4 className="font-medium">Student 1</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Name *</Label>
                    <Input
                      value={formData.student1_name}
                      onChange={(e) => setFormData((p) => ({ ...p, student1_name: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Photo</Label>
                    <div className="flex gap-2 items-center">
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={(e) => e.target.files?.[0] && handlePhotoUpload(e.target.files[0], 1)}
                      />
                      {formData.student1_photo && (
                        <img src={formData.student1_photo} alt="Preview" className="w-10 h-10 rounded-full object-cover" />
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Student 2 */}
              <div className="p-4 bg-muted/50 rounded-lg space-y-3">
                <h4 className="font-medium">Student 2</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Name *</Label>
                    <Input
                      value={formData.student2_name}
                      onChange={(e) => setFormData((p) => ({ ...p, student2_name: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Photo</Label>
                    <div className="flex gap-2 items-center">
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={(e) => e.target.files?.[0] && handlePhotoUpload(e.target.files[0], 2)}
                      />
                      {formData.student2_photo && (
                        <img src={formData.student2_photo} alt="Preview" className="w-10 h-10 rounded-full object-cover" />
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Topic */}
              <div className="space-y-2">
                <Label>Assigned Topic *</Label>
                <Input
                  value={formData.assigned_topic}
                  onChange={(e) => setFormData((p) => ({ ...p, assigned_topic: e.target.value }))}
                  required
                />
              </div>

              {/* Work Type */}
              <div className="space-y-2">
                <Label>Work Type *</Label>
                <Select
                  value={formData.work_type}
                  onValueChange={(v: WorkType) => setFormData((p) => ({ ...p, work_type: v }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {WORK_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Work Content */}
              <div className="space-y-2">
                <Label>
                  {formData.work_type === 'text' && 'Content'}
                  {formData.work_type === 'pdf' && 'PDF URL'}
                  {formData.work_type === 'link' && 'Link URL'}
                </Label>
                {formData.work_type === 'text' ? (
                  <Textarea
                    value={formData.work_content}
                    onChange={(e) => setFormData((p) => ({ ...p, work_content: e.target.value }))}
                    rows={4}
                  />
                ) : (
                  <Input
                    type="url"
                    value={formData.work_content}
                    onChange={(e) => setFormData((p) => ({ ...p, work_content: e.target.value }))}
                    placeholder={formData.work_type === 'pdf' ? 'https://example.com/file.pdf' : 'https://example.com'}
                  />
                )}
              </div>

              {/* Research Work */}
              <div className="space-y-2">
                <Label>Research Work (Optional)</Label>
                <Textarea
                  value={formData.research_work}
                  onChange={(e) => setFormData((p) => ({ ...p, research_work: e.target.value }))}
                  rows={3}
                />
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  {editingGroup ? 'Update' : 'Create'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Groups List */}
      {loading ? (
        <div className="text-center py-8 text-muted-foreground">Loading...</div>
      ) : groups.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No groups yet. Click "Add Group" to create one.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {groups.map((group) => (
            <Card key={group.id}>
              <CardHeader className="flex flex-row items-start justify-between pb-2">
                <div className="flex items-center gap-4">
                  <div className="flex -space-x-2">
                    {group.student1_photo ? (
                      <img src={group.student1_photo} alt="" className="w-10 h-10 rounded-full border-2 border-card object-cover" />
                    ) : (
                      <div className="w-10 h-10 rounded-full border-2 border-card bg-muted flex items-center justify-center">
                        <User className="w-5 h-5 text-muted-foreground" />
                      </div>
                    )}
                    {group.student2_photo ? (
                      <img src={group.student2_photo} alt="" className="w-10 h-10 rounded-full border-2 border-card object-cover" />
                    ) : (
                      <div className="w-10 h-10 rounded-full border-2 border-card bg-muted flex items-center justify-center">
                        <User className="w-5 h-5 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{group.student1_name} & {group.student2_name}</p>
                    <p className="text-xs text-muted-foreground">{group.assigned_topic}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => openEditDialog(group)}>
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => handleDelete(group.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminGroups;
