import React from 'react';
import { Link } from 'react-router-dom';
import { RedditIcon } from '@/components/ui/reddit-icon';

const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-black/10 backdrop-blur-md border-t border-white/10 relative z-10">
      <div className="container mx-auto px-6 py-2">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Left side - Social Links */}
          <div className="w-full flex items-center gap-4">
            <a
              href="https://www.reddit.com/r/joju/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center w-10 h-10 rounded-full bg-white/10 backdrop-blur-md hover:bg-white/20 transition-colors duration-200"
              aria-label="Visit Reddit"
            >
              <RedditIcon size={24} className="text-white/70 hover:text-white transition-colors" />
            </a>
          </div>
          
          {/* Center - Company info */}
          <div className="w-full flex items-center justify-center gap-4 text-xs text-white/60">
            <span>© 2025 Trustybits Inc.</span>
          </div>
          
          {/* Right side - Links */}
          <div className="w-full flex items-center justify-end gap-6">
            <Link 
              to="/privacy-policy"
              className="text-white/60 hover:text-white/80 text-xs underline underline-offset-2 transition-colors"
            >
              Privacy Policy
            </Link>
            <a 
              href="mailto:support@trustybits.com" 
              className="text-white/60 hover:text-white/80 text-xs underline underline-offset-2 transition-colors"
            >
              Contact
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
