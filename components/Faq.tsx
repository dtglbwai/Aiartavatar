





import React from 'react';

interface FaqProps {
  isOpen: boolean;
  onToggle: () => void;
}

const FaqItem: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => {
    return (
        <div className="bg-gray-700/50 rounded-lg p-3">
            <h3 className="font-semibold text-gray-100 mb-1">{title}</h3>
            <div className="text-gray-300">
                {children}
            </div>
        </div>
    );
};


const Faq: React.FC<FaqProps> = ({ isOpen, onToggle }) => {
  return (
    <footer className="w-full bg-gray-900 border-t border-gray-700">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={onToggle}
          className="w-full flex justify-between items-center p-4 text-left focus:outline-none hover:bg-gray-800/50 transition-colors"
          aria-expanded={isOpen}
          aria-controls="faq-content"
        >
          <h2 className="text-lg font-bold text-gray-200">Frequently Asked Questions (Cmd+/)</h2>
          <svg
            className={`w-5 h-5 text-gray-400 transform transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
          </svg>
        </button>

        <div
          id="faq-content"
          className={`transition-all duration-500 ease-in-out overflow-hidden ${
            isOpen ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'
          }`}
          style={{ maxHeight: isOpen ? '1000px' : '0' }}
        >
          <div className="px-4 pb-4">
            <div className="space-y-2 text-sm">
                 <FaqItem title="What is the AI Studio Producer?">
                    <p>
                      This mode acts as your AI mastering engineer. It's the final step in music production. You provide a composition plan (from the Music Composer), a vocal performance analysis (from the Vocal Studio), and a production goal (e.g., 'Radio-Ready Pop Hit'). The AI then generates a detailed, professional **Production & Mastering Plan** that instructs a human audio engineer on exactly how to mix, process, and master the track for a polished, commercial-quality release.
                    </p>
                </FaqItem>
                 <FaqItem title="What is the Vocal Studio?">
                    <p>
                      The Vocal Studio is your personal recording booth and AI vocal coach. You can upload a backing track (like a karaoke instrumental), record your own vocals over it using your microphone, and then listen to the playback. When you're ready, you can submit your vocal recording to the AI coach, which provides detailed, constructive feedback on your pitch, timing, and delivery to help you improve.
                    </p>
                </FaqItem>
                <FaqItem title="What is the Music Composing Machine?">
                    <p>
                      The Music Composer acts as your AI music theory and composition partner. Instead of generating audio, it helps you brainstorm and structure musical ideas. You fill out a brief describing the genre, mood, and instrumentation (including Indian folklore, Western, tribal, and invented instruments), and the AI generates a detailed musical blueprint, including song structure, chord progressions, melody descriptions, and mixing suggestions for a musician to develop.
                    </p>
                </FaqItem>
                <FaqItem title="What is the Video Studio?">
                  <p>
                    The Video Studio acts as your AI cinema post-production supervisor. You fill out a comprehensive creative brief for your project, and the AI generates a professional, step-by-step plan for your entire post-production workflow. The plan includes a detailed Edit Decision List (EDL) for visuals, plus a full audio plan with timestamped cues for Background Music (BGM), Background Sounds (BGS), specific Sound Effects (SFX), and a complete script for dubbing or voice-over work.
                  </p>
                </FaqItem>
                <FaqItem title="What is the Ad Creative Studio?">
                    <p>
                     This studio is your AI-powered ad agency. You create a detailed brief including your product, target audience, brand identity (logo and colors), and creative direction. The AI then generates a complete ad package, including both a custom visual (image) and professionally written ad copy (headline and text), which is presented as a preview in the chat.
                    </p>
                </FaqItem>
                <FaqItem title="How does the Brand Kit work in the Ad Creative Studio?">
                    <p>
                      To ensure brand consistency, you can upload your logo and specify your primary and secondary brand colors in the brief. The AI will incorporate these colors into the visual it generates, and the final ad preview will overlay your logo on the image, creating a ready-to-use ad creative.
                    </p>
                </FaqItem>
                <FaqItem title="What is the Art Studio?">
                    <p>
                      The Art Studio is a comprehensive suite for professional visual art production. It includes:
                      <br />- <strong>Photo Lab:</strong> Perform advanced generative fill. Upload a photo, mask an area, and describe what you want the AI to generate in its place.
                      <br />- <strong>Model Sheet:</strong> For 3D artists and character designers, this tool generates orthographic character views (front, side, back) from a single text description.
                      <br />- <strong>Logo Generator:</strong> Fill out a brief with your company name, style, and industry to generate professional logo concepts.
                      <br />- <strong>Banner Creator:</strong> Create eye-catching banners for websites or social media by providing a headline and call to action.
                    </p>
                </FaqItem>
                 <FaqItem title="What is Structural Referencing?">
                    <p>
                      This is an advanced feature in Image Generation that gives you more control. You can upload a reference image and instruct the AI to use its **Pose & Shape** (for characters) or its overall **Composition** as a blueprint for the new image you are creating with your text prompt.
                    </p>
                </FaqItem>
                <FaqItem title="What are the Filmbox capabilities?">
                    <p>
                      When in Image Generation, Editing, or Style Transfer modes, you can access Filmbox effects via the 'Advanced Settings'. This allows you to apply cinematic color grading like 'Teal & Orange', film emulations like 'Vintage 80s', or dramatic styles like 'Noir'. It also includes powerful restoration tools to convert old film negatives into color photos or restore and colorize damaged black & white pictures.
                    </p>
                </FaqItem>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Faq;