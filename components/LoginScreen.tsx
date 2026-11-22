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
    <div className="h-screen w-screen flex flex-col justify-center items-center bg-gray-900 text-gray-100 p-4">
      <div className="bg-gray-800 p-8 rounded-2xl shadow-2xl text-center max-w-sm w-full">
        <h1 className="text-2xl font-bold text-blue-400 mb-2">Welcome to Your AI Suite</h1>
        <p className="text-gray-400 mb-6">Sign in to continue.</p>
        
        <button
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition"
          onClick={handleLoginClick}
          disabled={isLoggingIn}
        >
          {isLoggingIn ? 'Signing in...' : 'Sign in with Google'}
        </button>

        <div className="mt-6 pt-4 border-t border-gray-700 text-[11px] font-mono text-gray-400 space-y-0.5">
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
