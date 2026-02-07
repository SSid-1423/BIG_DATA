import { useEffect, useState } from 'react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/integrations/supabase/client';
import { StudentGroup, WORK_TYPES } from '@/types/database';
import { Users, ExternalLink, FileText, User } from 'lucide-react';

const GroupsPage = () => {
  const [groups, setGroups] = useState<StudentGroup[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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

    fetchGroups();

    // Subscribe to real-time updates
    const channel = supabase
      .channel('student_groups_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'student_groups' }, () => {
        fetchGroups();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const getWorkTypeLabel = (type: string) => {
    return WORK_TYPES.find((w) => w.value === type)?.label || type;
  };

  const StudentCard = ({ name, photo }: { name: string; photo: string | null }) => (
    <div className="flex flex-col items-center text-center">
      <div className="w-20 h-20 md:w-24 md:h-24 rounded-full overflow-hidden bg-muted mb-3 border-2 border-border">
        {photo ? (
          <img src={photo} alt={name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <User className="w-8 h-8 text-muted-foreground" />
          </div>
        )}
      </div>
      <p className="font-medium text-foreground text-sm md:text-base">{name}</p>
    </div>
  );

  return (
    <PublicLayout>
      <PageHeader
        title="Student Groups"
        subtitle="View student pairs, assigned topics, and their collaborative work"
      />

      <section className="section-padding">
        <div className="container-academic">
          {/* Loading State */}
          {loading && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Card key={i}>
                  <CardHeader>
                    <Skeleton className="h-24 w-full" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-16 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Empty State */}
          {!loading && groups.length === 0 && (
            <EmptyState
              icon={<Users className="w-8 h-8 text-muted-foreground" />}
              title="No Groups Yet"
              description="Student groups will appear here once added by the admin."
            />
          )}

          {/* Group Cards */}
          {!loading && groups.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {groups.map((group, index) => (
                <Card
                  key={group.id}
                  className="card-hover animate-fade-in"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <CardHeader className="pb-4">
                    {/* Students */}
                    <div className="flex justify-center items-center gap-6 mb-4">
                      <StudentCard name={group.student1_name} photo={group.student1_photo} />
                      <div className="text-2xl text-muted-foreground font-light">&</div>
                      <StudentCard name={group.student2_name} photo={group.student2_photo} />
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    {/* Topic */}
                    <div>
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
                        Assigned Topic
                      </p>
                      <CardTitle className="text-lg">{group.assigned_topic}</CardTitle>
                    </div>

                    {/* Work Type & Content */}
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="secondary">
                          {getWorkTypeLabel(group.work_type)}
                        </Badge>
                      </div>

                      {group.work_type === 'text' && group.work_content && (
                        <div className="bg-muted rounded-lg p-3 text-sm text-foreground">
                          {group.work_content}
                        </div>
                      )}

                      {group.work_type === 'pdf' && group.work_content && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full"
                          asChild
                        >
                          <a href={group.work_content} target="_blank" rel="noopener noreferrer">
                            <FileText className="w-4 h-4 mr-2" />
                            View PDF
                          </a>
                        </Button>
                      )}

                      {group.work_type === 'link' && group.work_content && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full"
                          asChild
                        >
                          <a href={group.work_content} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="w-4 h-4 mr-2" />
                            View Link
                          </a>
                        </Button>
                      )}
                    </div>

                    {/* Research Work */}
                    {group.research_work && (
                      <div>
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
                          Research Work
                        </p>
                        <p className="text-sm text-foreground">{group.research_work}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
};

export default GroupsPage;
