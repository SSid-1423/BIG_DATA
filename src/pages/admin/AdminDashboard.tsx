import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { FlaskConical, BookOpen, FileQuestion, Users } from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    labs: 0,
    notes: 0,
    pyqs: 0,
    groups: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      const [labsRes, notesRes, pyqsRes, groupsRes] = await Promise.all([
        supabase.from('lab_assignments').select('id', { count: 'exact', head: true }),
        supabase.from('notes').select('id', { count: 'exact', head: true }),
        supabase.from('pyqs').select('id', { count: 'exact', head: true }),
        supabase.from('student_groups').select('id', { count: 'exact', head: true }),
      ]);

      setStats({
        labs: labsRes.count || 0,
        notes: notesRes.count || 0,
        pyqs: pyqsRes.count || 0,
        groups: groupsRes.count || 0,
      });
      setLoading(false);
    };

    fetchStats();
  }, []);

  const statCards = [
    { label: 'Lab Assignments', value: stats.labs, icon: FlaskConical, color: 'bg-blue-500' },
    { label: 'Notes', value: stats.notes, icon: BookOpen, color: 'bg-emerald-500' },
    { label: 'PYQs', value: stats.pyqs, icon: FileQuestion, color: 'bg-amber-500' },
    { label: 'Student Groups', value: stats.groups, icon: Users, color: 'bg-purple-500' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Welcome to the admin panel</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => (
          <Card key={stat.label} className="card-hover">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.label}
              </CardTitle>
              <div className={`p-2 rounded-lg ${stat.color}`}>
                <stat.icon className="w-4 h-4 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">
                {loading ? '-' : stat.value}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Use the sidebar to navigate to different sections and manage your content.
            All changes will be reflected immediately on the public site.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminDashboard;
