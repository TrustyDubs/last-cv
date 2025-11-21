import { useLocation } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

// Note, we fixed the previous 404 error by adding the vercel.json file, as the issue was specific to Vercel deployment.
// This 404 file was not what we were encountering but will be one that we should further flesh out for the app, matching theme and style.

// Adjusted some of the basic styling to better match our other pages. Will still want to make something a little more unique and fun eventually.
  return (
    <div className="min-h-screen flex items-center justify-center bg-background transition-colors duration-300">
      <div className="text-center p-8 rounded-lg shadow-lg bg-zinc-900/90 border border-zinc-800 max-w-md w-full">
        <svg width="56" height="56" viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg" className="mx-auto mb-6">
          <circle cx="28" cy="28" r="26" stroke="#222" strokeWidth="2" fill="none" className="stroke-white" />
          <path d="M18 34L38 34" stroke="#222" strokeWidth="2.5" strokeLinecap="round" className="stroke-white" />
          <path d="M23 22C23 19.7909 24.7909 18 27 18C29.2091 18 31 19.7909 31 22C31 24.2091 29.2091 26 27 26C24.7909 26 23 24.2091 23 22Z" stroke="#222" strokeWidth="2.5" className="stroke-white" />
        </svg>
        <h1 className="text-5xl font-extrabold mb-2 tracking-tight text-white">404</h1>
        <p className="text-lg md:text-xl text-gray-500 mb-6">Oops! The page you’re looking for doesn’t exist.</p>
        <a href="/" className="inline-block px-6 py-3 rounded-lg bg-white text-black font-semibold shadow-md hover:bg-zinc-400 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2">
          Return to Home
        </a>
      </div>
    </div>
  );
};

export default NotFound;
