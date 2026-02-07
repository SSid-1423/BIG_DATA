import { Link } from 'react-router-dom';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FlaskConical, BookOpen, Users, ArrowRight, Sparkles } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { motion } from 'framer-motion';
import { StaggerContainer, StaggerItem, FloatingElement, HoverScale } from '@/components/ui/PageTransition';

const features = [
  {
    icon: FlaskConical,
    title: 'Lab Work',
    description: 'Access day-wise lab assignments with code examples, descriptions, and expected outputs.',
    href: '/lab-work',
    gradient: 'from-blue-500 to-cyan-400',
  },
  {
    icon: BookOpen,
    title: 'Notes & PYQs',
    description: 'Download comprehensive study notes and previous year question papers.',
    href: '/notes-pyqs',
    gradient: 'from-emerald-500 to-teal-400',
  },
  {
    icon: Users,
    title: 'Groups',
    description: 'View student group assignments, topics, and collaborative research work.',
    href: '/groups',
    gradient: 'from-amber-500 to-orange-400',
  },
];

const Index = () => {
  // Fetch real-time counts from database
  const { data: labCount = 0 } = useQuery({
    queryKey: ['lab-assignments-count'],
    queryFn: async () => {
      const { count } = await supabase
        .from('lab_assignments')
        .select('*', { count: 'exact', head: true });
      return count || 0;
    },
  });

  const { data: notesCount = 0 } = useQuery({
    queryKey: ['notes-count'],
    queryFn: async () => {
      const { count } = await supabase
        .from('notes')
        .select('*', { count: 'exact', head: true });
      return count || 0;
    },
  });

  const { data: pyqsCount = 0 } = useQuery({
    queryKey: ['pyqs-count'],
    queryFn: async () => {
      const { count } = await supabase
        .from('pyqs')
        .select('*', { count: 'exact', head: true });
      return count || 0;
    },
  });

  const { data: groupsCount = 0 } = useQuery({
    queryKey: ['student-groups-count'],
    queryFn: async () => {
      const { count } = await supabase
        .from('student_groups')
        .select('*', { count: 'exact', head: true });
      return count || 0;
    },
  });

  const stats = [
    { value: labCount, label: 'Lab Assignments' },
    { value: notesCount, label: 'Study Notes' },
    { value: pyqsCount, label: 'PYQ Papers' },
    { value: groupsCount, label: 'Student Groups' },
  ];

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="hero-gradient text-white py-20 lg:py-32 relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <FloatingElement className="absolute top-20 right-10 opacity-20" duration={4} distance={15}>
            <div className="w-32 h-32 rounded-full bg-white/10 blur-xl" />
          </FloatingElement>
          <FloatingElement className="absolute bottom-20 left-10 opacity-15" duration={5} distance={20}>
            <div className="w-48 h-48 rounded-full bg-accent/20 blur-2xl" />
          </FloatingElement>
          <FloatingElement className="absolute top-1/2 right-1/4 opacity-10" duration={6} distance={12}>
            <div className="w-24 h-24 rounded-full bg-white/20 blur-lg" />
          </FloatingElement>
        </div>

        <div className="container-academic relative z-10">
          <motion.div 
            className="max-w-3xl"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <motion.div 
              className="badge-academic bg-white/10 text-white mb-6 inline-flex items-center gap-2"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
            >
              <Sparkles className="w-4 h-4" />
              Welcome to Your Academic Hub
            </motion.div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
              Your Complete
              <span className="block text-gold-light drop-shadow-lg">College Resource Portal</span>
            </h1>
            <p className="text-lg md:text-xl text-white/80 mb-8 leading-relaxed">
              Access lab work, download notes and previous year questions, and explore 
              group projects — all in one place. No login required for students.
            </p>
            
            {/* Quick Access Chips with 3D effect */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <span className="text-white/60 text-sm">Quick access:</span>
              {[
                { to: '/lab-work', icon: FlaskConical, label: 'Lab Work' },
                { to: '/notes-pyqs', icon: BookOpen, label: 'Notes & PYQs' },
                { to: '/groups', icon: Users, label: 'Groups' },
              ].map((item, index) => (
                <motion.div
                  key={item.to}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + index * 0.1 }}
                >
                  <Link to={item.to} className="group">
                    <motion.span 
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white text-sm font-medium shadow-lg shadow-black/10"
                      whileHover={{ 
                        scale: 1.05, 
                        backgroundColor: 'rgba(255,255,255,0.2)',
                        boxShadow: '0 10px 30px -10px rgba(0,0,0,0.3)'
                      }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ type: "spring", stiffness: 400, damping: 17 }}
                    >
                      <item.icon className="w-4 h-4" />
                      {item.label}
                      <ArrowRight className="w-3 h-3 opacity-0 -ml-1 group-hover:opacity-100 group-hover:ml-0 transition-all duration-200" />
                    </motion.span>
                  </Link>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="section-padding bg-background">
        <div className="container-academic">
          <motion.div 
            className="text-center max-w-2xl mx-auto mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Everything You Need
            </h2>
            <div className="section-divider mb-6" />
            <p className="text-muted-foreground text-lg">
              Access all your academic resources organized and ready for you
            </p>
          </motion.div>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {features.map((feature) => (
              <StaggerItem key={feature.title}>
                <Link to={feature.href}>
                  <HoverScale scale={1.03}>
                    <Card className="h-full cursor-pointer border-border/50 bg-card shadow-card hover:shadow-card-hover transition-shadow duration-300 overflow-hidden group">
                      <CardHeader className="relative">
                        {/* Gradient glow effect on hover */}
                        <div className={`absolute -top-20 -right-20 w-40 h-40 rounded-full bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-20 blur-3xl transition-opacity duration-500`} />
                        
                        <motion.div 
                          className={`w-14 h-14 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-4 shadow-lg`}
                          whileHover={{ rotate: [0, -10, 10, 0], scale: 1.1 }}
                          transition={{ duration: 0.4 }}
                        >
                          <feature.icon className="w-7 h-7 text-white" />
                        </motion.div>
                        <CardTitle className="text-xl">{feature.title}</CardTitle>
                        <CardDescription className="text-muted-foreground">
                          {feature.description}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <span className="inline-flex items-center text-primary font-medium text-sm group/link">
                          View {feature.title}
                          <ArrowRight className="ml-2 w-4 h-4 group-hover/link:translate-x-1 transition-transform" />
                        </span>
                      </CardContent>
                    </Card>
                  </HoverScale>
                </Link>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-muted/50 relative overflow-hidden">
        {/* Subtle animated background */}
        <div className="absolute inset-0 opacity-30 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-accent/5 rounded-full blur-3xl" />
        </div>
        
        <div className="container-academic relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div 
                key={stat.label} 
                className="text-center"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <motion.div 
                  className="text-3xl md:text-4xl font-bold text-primary mb-2"
                  initial={{ scale: 0.5 }}
                  whileInView={{ scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ type: "spring", stiffness: 200, delay: index * 0.1 + 0.2 }}
                >
                  {stat.value}
                </motion.div>
                <div className="text-muted-foreground text-sm">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default Index;
