import { useEffect, useState } from 'react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { PageHeader } from '@/components/ui/PageHeader';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { EmptyState } from '@/components/ui/EmptyState';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/integrations/supabase/client';
import { LabAssignment, PROGRAMMING_LANGUAGES } from '@/types/database';
import { FlaskConical, Calendar, Code2 } from 'lucide-react';

const LabWorkPage = () => {
  const [labs, setLabs] = useState<LabAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  useEffect(() => {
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

    fetchLabs();

    // Subscribe to real-time updates
    const channel = supabase
      .channel('lab_assignments_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'lab_assignments' }, () => {
        fetchLabs();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const days = [...new Set(labs.map((lab) => lab.day_number))].sort((a, b) => a - b);
  const filteredLabs = selectedDay ? labs.filter((lab) => lab.day_number === selectedDay) : labs;

  const getLanguageLabel = (value: string) => {
    return PROGRAMMING_LANGUAGES.find((l) => l.value === value)?.label || value;
  };

  return (
    <PublicLayout>
      <PageHeader
        title="Lab Work"
        subtitle="Access all lab assignments organized by day with code examples and expected outputs"
      />

      <section className="section-padding">
        <div className="container-academic">
          {/* Day Filter */}
          {days.length > 0 && (
            <div className="mb-8 flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedDay(null)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedDay === null
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                }`}
              >
                All Days
              </button>
              {days.map((day) => (
                <button
                  key={day}
                  onClick={() => setSelectedDay(day)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    selectedDay === day
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground hover:bg-muted/80'
                  }`}
                >
                  Day {day}
                </button>
              ))}
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="space-y-6">
              {[1, 2, 3].map((i) => (
                <Card key={i}>
                  <CardHeader>
                    <Skeleton className="h-6 w-48" />
                    <Skeleton className="h-4 w-32 mt-2" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-32 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Empty State */}
          {!loading && labs.length === 0 && (
            <EmptyState
              icon={<FlaskConical className="w-8 h-8 text-muted-foreground" />}
              title="No Lab Assignments Yet"
              description="Lab assignments will appear here once added by the admin."
            />
          )}

          {/* Lab Cards */}
          {!loading && filteredLabs.length > 0 && (
            <div className="space-y-8">
              {filteredLabs.map((lab, index) => (
                <Card
                  key={lab.id}
                  className="overflow-hidden animate-fade-in"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <CardHeader className="bg-gradient-to-r from-primary/5 to-transparent">
                    <div className="flex flex-wrap items-center gap-3 mb-2">
                      <Badge variant="secondary" className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        Day {lab.day_number}
                      </Badge>
                      <Badge variant="outline" className="flex items-center gap-1">
                        <Code2 className="w-3 h-3" />
                        {getLanguageLabel(lab.programming_language)}
                      </Badge>
                    </div>
                    <CardTitle className="text-xl md:text-2xl">{lab.title}</CardTitle>
                    {lab.description && (
                      <CardDescription className="text-base mt-2">
                        {lab.description}
                      </CardDescription>
                    )}
                  </CardHeader>

                  <CardContent className="space-y-6 pt-6">
                    {/* Code Block */}
                    {lab.code && (
                      <div>
                        <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                          Code
                        </h4>
                        <CodeBlock
                          code={lab.code}
                          language={lab.programming_language}
                          fileName={`${lab.title.toLowerCase().replace(/\s+/g, '-')}`}
                        />
                      </div>
                    )}

                    {/* Expected Output */}
                    {(lab.expected_output_text || lab.expected_output_image) && (
                      <div>
                        <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                          Expected Output
                        </h4>
                        <div className="space-y-4">
                          {lab.expected_output_text && (
                            <div className="bg-muted rounded-lg p-4">
                              <pre className="text-sm whitespace-pre-wrap font-mono text-foreground">
                                {lab.expected_output_text}
                              </pre>
                            </div>
                          )}
                          {lab.expected_output_image && (
                            <div className="rounded-lg overflow-hidden border border-border">
                              <img
                                src={lab.expected_output_image}
                                alt="Expected output"
                                className="w-full max-w-2xl"
                              />
                            </div>
                          )}
                        </div>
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

export default LabWorkPage;
