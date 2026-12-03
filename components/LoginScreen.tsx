import React, { useState } from 'react';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '../services/firebase';

interface LoginScreenProps {
  onLogin: () => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleLoginClick = async () => {
    setIsLoggingIn(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      onLogin();
    } catch (error: any) {
      console.error('Login failed', error);
      console.error('Error Code:', error.code);
      console.error('Error Message:', error.message);
      setIsLoggingIn(false);
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col justify-center items-center bg-slate-950 text-slate-100 p-4">
      <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-2xl text-center max-w-sm w-full space-y-6">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-16 h-16 rounded-2xl overflow-hidden border border-indigo-500/40 shadow-xl shadow-indigo-500/20 bg-slate-950">
            <img 
              src="/src/assets/images/logo_trueartavatar_brand_1795678734929.jpg" 
              alt="TrueArtAvatar Brand Logo" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-300 bg-clip-text text-transparent">
            TrueArtAvatar Suite
          </h1>
          <p className="text-xs text-slate-400">Autonomous Enterprise Production & AI Studios</p>
        </div>
        
        <div className="space-y-3 w-full">
          <button
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-4 rounded-xl transition shadow-lg shadow-blue-600/20"
            onClick={handleLoginClick}
            disabled={isLoggingIn}
          >
            {isLoggingIn ? 'Signing in...' : 'Sign in with Google'}
          </button>
          
          <button
            className="w-full bg-slate-800 hover:bg-slate-700 text-indigo-300 hover:text-white font-medium py-2.5 px-4 rounded-xl transition border border-indigo-500/30 text-xs"
            onClick={() => onLogin()}
          >
            Enter Studio (Guest / Demo Mode)
          </button>
        </div>

        <div className="mt-6 pt-4 border-t border-gray-800 text-[11px] font-mono text-gray-400 space-y-0.5">
          <div>Ownership ID: <span className="text-gray-200 font-semibold">SGSR14061977820DLVR</span></div>
          <div>
            <a href="mailto:dtglbw@gmail.com" className="text-blue-400 hover:underline">
              dtglbw@gmail.com
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;
