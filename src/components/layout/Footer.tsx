import { GraduationCap, Mail, Phone, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Footer = () => {
  return (
    <footer className="hero-gradient text-white">
      <div className="container-academic py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-xl bg-white/10">
                <GraduationCap className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-semibold">Academic Portal</h3>
            </div>
            <p className="text-white/70 text-sm leading-relaxed">
              Your comprehensive resource hub for lab work, notes, previous year questions, 
              and collaborative group projects.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/lab-work" className="text-white/70 hover:text-white transition-colors text-sm">
                  Lab Work
                </Link>
              </li>
              <li>
                <Link to="/notes-pyqs" className="text-white/70 hover:text-white transition-colors text-sm">
                  Notes & PYQs
                </Link>
              </li>
              <li>
                <Link to="/groups" className="text-white/70 hover:text-white transition-colors text-sm">
                  Groups
                </Link>
              </li>
              <li>
                <Link to="/admin" className="text-white/70 hover:text-white transition-colors text-sm">
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-4">Contact</h4>
            <ul className="space-y-3">
              <li>
                <a 
                  href="mailto:25p03f1011@iiitbhopal.ac.in" 
                  className="flex items-center gap-2 text-white/70 hover:text-white transition-colors text-sm"
                >
                  <Mail className="w-4 h-4" />
                  <span>25p03f1011@iiitbhopal.ac.in</span>
                </a>
              </li>
              <li>
                <a 
                  href="tel:+919935379254" 
                  className="flex items-center gap-2 text-white/70 hover:text-white transition-colors text-sm"
                >
                  <Phone className="w-4 h-4" />
                  <span>+91 9935379254</span>
                </a>
              </li>
              <li className="flex items-center gap-2 text-white/70 text-sm">
                <MapPin className="w-4 h-4" />
                <span>NTB Building, IIIT Bhopal</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-white/10 text-center text-white/50 text-sm">
          <p>© {new Date().getFullYear()} Academic Portal. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};
