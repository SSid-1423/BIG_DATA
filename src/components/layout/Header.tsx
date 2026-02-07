import { Link, useLocation } from 'react-router-dom';
import { GraduationCap, Menu, X, ChevronLeft } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useMobileBackNavigation } from '@/hooks/useMobileBackNavigation';
import { motion, AnimatePresence } from 'framer-motion';

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/lab-work', label: 'Lab Work' },
  { href: '/notes-pyqs', label: 'Notes & PYQs' },
  { href: '/groups', label: 'Groups' },
];

export const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { goBack, canGoBack } = useMobileBackNavigation();

  return (
    <header className="sticky top-0 z-50 glass border-b border-border/50">
      <div className="container-academic">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Mobile Back Button */}
          <AnimatePresence mode="wait">
            {canGoBack && (
              <motion.button
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                onClick={goBack}
                className="md:hidden p-2 -ml-2 mr-1 text-foreground/70 hover:text-foreground active:scale-95 transition-all"
                aria-label="Go back"
              >
                <ChevronLeft className="w-6 h-6" />
              </motion.button>
            )}
          </AnimatePresence>

          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="p-2 rounded-xl hero-gradient text-white shadow-card group-hover:shadow-elevated transition-shadow duration-300">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div className="hidden sm:block">
              <h1 className="font-serif text-lg md:text-xl font-semibold text-foreground">
                Academic Portal
              </h1>
              <p className="text-xs text-muted-foreground">College Resources Hub</p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className={cn(
                  'nav-link',
                  location.pathname === link.href && 'active text-foreground'
                )}
              >
                {link.label}
              </Link>
            ))}
            <Link to="/admin">
              <Button variant="outline" size="sm" className="ml-4">
                Admin Login
              </Button>
            </Link>
          </nav>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 text-foreground active:scale-95 transition-transform"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.nav 
              className="md:hidden py-4 border-t border-border/50"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex flex-col gap-2">
                {navLinks.map((link, index) => (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Link
                      to={link.href}
                      className={cn(
                        'px-4 py-3 rounded-lg text-sm font-medium transition-all active:scale-[0.98]',
                        location.pathname === link.href
                          ? 'bg-primary/10 text-primary'
                          : 'text-foreground/70 hover:bg-muted active:bg-muted'
                      )}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {link.label}
                    </Link>
                  </motion.div>
                ))}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: navLinks.length * 0.05 }}
                >
                  <Link 
                    to="/admin" 
                    className="px-4 py-3 block"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Button variant="outline" size="sm" className="w-full">
                      Admin Login
                    </Button>
                  </Link>
                </motion.div>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};
