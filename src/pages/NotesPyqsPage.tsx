import { useEffect, useState } from 'react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/integrations/supabase/client';
import { Note, Pyq } from '@/types/database';
import { BookOpen, FileQuestion, Download, FileText } from 'lucide-react';

const NotesPyqsPage = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [pyqs, setPyqs] = useState<Pyq[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const [notesRes, pyqsRes] = await Promise.all([
        supabase.from('notes').select('*').order('created_at', { ascending: false }),
        supabase.from('pyqs').select('*').order('created_at', { ascending: false }),
      ]);

      if (notesRes.data) setNotes(notesRes.data as unknown as Note[]);
      if (pyqsRes.data) setPyqs(pyqsRes.data as unknown as Pyq[]);
      setLoading(false);
    };

    fetchData();

    // Subscribe to real-time updates
    const notesChannel = supabase
      .channel('notes_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notes' }, () => {
        supabase.from('notes').select('*').order('created_at', { ascending: false })
          .then(({ data }) => data && setNotes(data as unknown as Note[]));
      })
      .subscribe();

    const pyqsChannel = supabase
      .channel('pyqs_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pyqs' }, () => {
        supabase.from('pyqs').select('*').order('created_at', { ascending: false })
          .then(({ data }) => data && setPyqs(data as unknown as Pyq[]));
      })
      .subscribe();

    return () => {
      supabase.removeChannel(notesChannel);
      supabase.removeChannel(pyqsChannel);
    };
  }, []);

  const handleDownload = (url: string, fileName: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName || 'download';
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const FileCard = ({ title, fileUrl, fileName, type }: { 
    title: string; 
    fileUrl: string; 
    fileName: string | null;
    type: 'note' | 'pyq';
  }) => (
    <Card className="card-hover">
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          <div className={`p-3 rounded-lg ${type === 'note' ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
            <FileText className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-foreground truncate">{title}</h4>
            {fileName && (
              <p className="text-sm text-muted-foreground truncate mt-1">{fileName}</p>
            )}
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleDownload(fileUrl, fileName || title)}
            className="shrink-0"
          >
            <Download className="w-4 h-4 mr-1" />
            Download
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <PublicLayout>
      <PageHeader
        title="Notes & Previous Year Questions"
        subtitle="Download comprehensive study materials and past exam papers"
      />

      <section className="section-padding">
        <div className="container-academic">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Notes Section */}
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 rounded-lg bg-emerald-100">
                  <BookOpen className="w-5 h-5 text-emerald-600" />
                </div>
                <h2 className="text-2xl font-bold text-foreground">Notes</h2>
              </div>

              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <Card key={i}>
                      <CardContent className="p-4">
                        <Skeleton className="h-16 w-full" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : notes.length === 0 ? (
                <EmptyState
                  icon={<BookOpen className="w-8 h-8 text-muted-foreground" />}
                  title="No Notes Available"
                  description="Study notes will be uploaded by admin soon."
                />
              ) : (
                <div className="space-y-4">
                  {notes.map((note, index) => (
                    <div
                      key={note.id}
                      className="animate-fade-in"
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <FileCard
                        title={note.title}
                        fileUrl={note.file_url}
                        fileName={note.file_name}
                        type="note"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* PYQs Section */}
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 rounded-lg bg-amber-100">
                  <FileQuestion className="w-5 h-5 text-amber-600" />
                </div>
                <h2 className="text-2xl font-bold text-foreground">Previous Year Questions</h2>
              </div>

              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <Card key={i}>
                      <CardContent className="p-4">
                        <Skeleton className="h-16 w-full" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : pyqs.length === 0 ? (
                <EmptyState
                  icon={<FileQuestion className="w-8 h-8 text-muted-foreground" />}
                  title="No PYQs Available"
                  description="Previous year question papers will be uploaded soon."
                />
              ) : (
                <div className="space-y-4">
                  {pyqs.map((pyq, index) => (
                    <div
                      key={pyq.id}
                      className="animate-fade-in"
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <FileCard
                        title={pyq.title}
                        fileUrl={pyq.file_url}
                        fileName={pyq.file_name}
                        type="pyq"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default NotesPyqsPage;
