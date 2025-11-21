import { motion } from 'framer-motion';
import { Info } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

interface BannerProps {
  showWhenUnauthenticated?: boolean;
}

export function Banner({ showWhenUnauthenticated = false }: BannerProps) {
  const navigate = useNavigate();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [hoverTimer, setHoverTimer] = useState<NodeJS.Timeout | null>(null);
  const [collapseTimer, setCollapseTimer] = useState<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // After 8 seconds, slide the banner to the right
    const timer = setTimeout(() => {
      setIsCollapsed(true);
    }, 8000);

    return () => clearTimeout(timer);
  }, []);

  const handleMouseEnter = () => {
    // Clear any pending collapse timer when mouse enters
    if (collapseTimer) {
      clearTimeout(collapseTimer);
      setCollapseTimer(null);
    }

    if (isCollapsed) {
      // Start a 2-second timer to fully expand the banner
      const timer = setTimeout(() => {
        setIsCollapsed(false);
      }, 2000);
      setHoverTimer(timer);
    }
  };

  const handleMouseLeave = () => {
    // Clear the expand timer if user stops hovering before 2 seconds
    if (hoverTimer) {
      clearTimeout(hoverTimer);
      setHoverTimer(null);
    }

    // If banner is fully expanded, start a timer to collapse it
    if (!isCollapsed) {
      const timer = setTimeout(() => {
        setIsCollapsed(true);
      }, 2000);
      setCollapseTimer(timer);
    }
  };

  // Only display if showWhenUnauthenticated is true
  if (!showWhenUnauthenticated) {
    return null;
  }

  return (
    <motion.div
      className="fixed bg-[rgba(151,71,255,0.34)] backdrop-blur-md box-border rounded-l-[8px] top-[72px] right-0 z-50"
      data-name="Notification"
      initial={{ x: 0 }}
      animate={{ 
        x: isCollapsed ? 'calc(100% - 52px)' : 0  // Slide right, leave only icon visible (20px icon + 32px padding)
      }}
      whileHover={{
        x: 0  // Keep flush with right edge on hover
      }}
      transition={{ 
        duration: 0.5,
        ease: "easeInOut"
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Border overlay */}
      <div 
        aria-hidden="true" 
        className="absolute border-[#9747ff] border-[1px_1px_1px] border-solid inset-0 pointer-events-none rounded-l-[8px]" 
      />
      
      <div className="flex flex-row items-center size-full">
        <div className="box-border content-stretch flex gap-[12px] items-center p-[16px] relative size-full">
          {/* Title with Icon and Content */}
          <div className="basis-0 content-stretch flex gap-[12px] grow items-center min-h-px min-w-px relative shrink-0" data-name="Title">
            {/* Info Icon */}
            <Info className="size-[20px] stroke-[#2c2c2c] dark:stroke-neutral-100 shrink-0" />
            
            {/* Stack with Content and Button */}
            <div className="basis-0 content-stretch flex gap-[16px] grow items-center min-h-px min-w-px relative shrink-0" data-name="Stack">
              {/* Content Text - Hidden when collapsed */}
              <motion.div 
                className="basis-0 content-stretch flex gap-[4px] grow items-start leading-[1.4] min-h-px min-w-px not-italic relative shrink-0 text-[#2c2c2c] dark:text-neutral-100 text-[16px] text-nowrap whitespace-pre overflow-hidden" 
                data-name="Content"
                animate={{
                  width: isCollapsed ? 0 : 'auto',
                  opacity: isCollapsed ? 0 : 1,
                  marginRight: isCollapsed ? 0 : 16
                }}
                transition={{ duration: 0.5, ease: "easeInOut" }}
              >
                <p className="relative shrink-0">GUEST:</p>
                <p className="relative shrink-0">You are currently browsing Joju as a anonymous user. Want to create your own profile?</p>
              </motion.div>
              
              {/* Button */}
              <button 
                onClick={() => navigate('/login')}
                className="bg-[#2c2c2c] dark:bg-neutral-100 relative rounded-[8px] shrink-0 cursor-pointer hover:opacity-90 transition-opacity" 
                data-name="Button"
              >
                <div className="box-border content-stretch flex gap-[8px] items-center justify-center overflow-clip p-[8px] relative rounded-[inherit]">
                  <p className="leading-none not-italic relative shrink-0 text-[16px] text-neutral-100 dark:text-[#2c2c2c] text-nowrap whitespace-pre">Create Account</p>
                </div>
                <div aria-hidden="true" className="absolute border border-[#444444] dark:border-neutral-300 border-solid inset-0 pointer-events-none rounded-[8px]" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
