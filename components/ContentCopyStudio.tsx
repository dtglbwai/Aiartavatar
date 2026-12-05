
import React, { useState } from 'react';
import { ContentCopyTask } from '../types';

interface ContentCopyStudioProps {
    onGenerate: (task: ContentCopyTask, payload: any) => void;
    isSending: boolean;
}

type Category = 'blog' | 'social' | 'ads' | 'website' | 'email';

const SidebarButton: React.FC<{ label: string; isActive: boolean; onClick: () => void }> = ({ label, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`w-full text-left px-4 py-3 text-sm font-medium transition-colors border-l-2 ${
            isActive 
                ? 'bg-blue-600/20 text-blue-400 border-blue-500' 
                : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200 border-transparent'
        }`}
    >
        {label}
    </button>
);

const ContentCopyStudio: React.FC<ContentCopyStudioProps> = ({ onGenerate, isSending }) => {
    const [activeCategory, setActiveCategory] = useState<Category>('blog');
    const [activeTask, setActiveTask] = useState<ContentCopyTask>(ContentCopyTask.BLOG_IDEAS);
    
    // Common State
    const [topic, setTopic] = useState('');
    const [keywords, setKeywords] = useState('');
    const [tone, setTone] = useState('Professional');
    const [audience, setAudience] = useState('');
    const [productName, setProductName] = useState('');
    
    // Reset inputs when task changes
    const handleTaskChange = (task: ContentCopyTask) => {
        setActiveTask(task);
        // Optional: clear state or keep it for continuity
    };

    const handleSubmit = () => {
        onGenerate(activeTask, {
            topic,
            keywords,
            tone,
            audience,
            productName
        });
    };

    const renderForm = () => (
        <div className="space-y-6">
            <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Topic / Subject</label>
                <textarea 
                    value={topic} 
                    onChange={e => setTopic(e.target.value)} 
                    rows={3} 
                    className="w-full p-3 bg-gray-700 rounded-lg resize-y focus:ring-2 focus:ring-blue-500 outline-none" 
                    placeholder="What is this content about?" 
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Target Audience</label>
                    <input 
                        type="text" 
                        value={audience} 
                        onChange={e => setAudience(e.target.value)} 
                        className="w-full p-3 bg-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                        placeholder="e.g. Small Business Owners" 
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Tone of Voice</label>
                    <select 
                        value={tone} 
                        onChange={e => setTone(e.target.value)} 
                        className="w-full p-3 bg-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    >
                        <option>Professional</option>
                        <option>Casual & Friendly</option>
                        <option>Witty & Humorous</option>
                        <option>Urgent & Salesy</option>
                        <option>Inspirational</option>
                        <option>Educational</option>
                    </select>
                </div>
            </div>

            {(activeCategory === 'blog' || activeCategory === 'website') && (
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Keywords (SEO)</label>
                    <input 
                        type="text" 
                        value={keywords} 
                        onChange={e => setKeywords(e.target.value)} 
                        className="w-full p-3 bg-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                        placeholder="e.g. AI tools, productivity, automation" 
                    />
                </div>
            )}

            {(activeCategory === 'ads' || activeCategory === 'email' || activeTask === ContentCopyTask.FRAMEWORK_AIDA || activeTask === ContentCopyTask.FRAMEWORK_PAS) && (
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Product / Brand Name</label>
                    <input 
                        type="text" 
                        value={productName} 
                        onChange={e => setProductName(e.target.value)} 
                        className="w-full p-3 bg-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                        placeholder="e.g. Acme Corp" 
                    />
                </div>
            )}

            <button 
                onClick={handleSubmit} 
                disabled={!topic || isSending} 
                className="w-full p-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 rounded-xl font-bold text-white shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
                {isSending ? (
                    <>
                        <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                        Writing...
                    </>
                ) : 'Generate Content'}
            </button>
        </div>
    );

    return (
        <div className="flex h-full bg-gray-900">
            {/* Sidebar */}
            <div className="w-64 bg-gray-800 border-r border-gray-700 flex flex-col overflow-y-auto custom-scrollbar">
                <div className="p-6">
                    <h2 className="text-xl font-bold text-white mb-1">TrueArtAvatar CopyLab</h2>
                    <p className="text-xs text-gray-400">Professional Copywriting Suite</p>
                </div>

                <div className="flex-1">
                    <div className="px-4 py-2 text-xs font-bold text-gray-500 uppercase tracking-wider mt-2">Blogging</div>
                    <SidebarButton label="Blog Post Ideas" isActive={activeTask === ContentCopyTask.BLOG_IDEAS} onClick={() => { setActiveCategory('blog'); handleTaskChange(ContentCopyTask.BLOG_IDEAS); }} />
                    <SidebarButton label="Blog Outline" isActive={activeTask === ContentCopyTask.BLOG_OUTLINE} onClick={() => { setActiveCategory('blog'); handleTaskChange(ContentCopyTask.BLOG_OUTLINE); }} />
                    <SidebarButton label="Full Article Writer" isActive={activeTask === ContentCopyTask.BLOG_FULL} onClick={() => { setActiveCategory('blog'); handleTaskChange(ContentCopyTask.BLOG_FULL); }} />

                    <div className="px-4 py-2 text-xs font-bold text-gray-500 uppercase tracking-wider mt-4">Social Media</div>
                    <SidebarButton label="Social Captions" isActive={activeTask === ContentCopyTask.SOCIAL_CAPTION} onClick={() => { setActiveCategory('social'); handleTaskChange(ContentCopyTask.SOCIAL_CAPTION); }} />
                    <SidebarButton label="Short Thread" isActive={activeTask === ContentCopyTask.SOCIAL_THREAD} onClick={() => { setActiveCategory('social'); handleTaskChange(ContentCopyTask.SOCIAL_THREAD); }} />

                    <div className="px-4 py-2 text-xs font-bold text-gray-500 uppercase tracking-wider mt-4">Marketing & Ads</div>
                    <SidebarButton label="AIDA Framework" isActive={activeTask === ContentCopyTask.FRAMEWORK_AIDA} onClick={() => { setActiveCategory('ads'); handleTaskChange(ContentCopyTask.FRAMEWORK_AIDA); }} />
                    <SidebarButton label="PAS Framework" isActive={activeTask === ContentCopyTask.FRAMEWORK_PAS} onClick={() => { setActiveCategory('ads'); handleTaskChange(ContentCopyTask.FRAMEWORK_PAS); }} />

                    <div className="px-4 py-2 text-xs font-bold text-gray-500 uppercase tracking-wider mt-4">Website & SEO</div>
                    <SidebarButton label="Website Hero Copy" isActive={activeTask === ContentCopyTask.WEBSITE_HERO} onClick={() => { setActiveCategory('website'); handleTaskChange(ContentCopyTask.WEBSITE_HERO); }} />
                    <SidebarButton label="SEO Meta Tags" isActive={activeTask === ContentCopyTask.SEO_META} onClick={() => { setActiveCategory('website'); handleTaskChange(ContentCopyTask.SEO_META); }} />

                    <div className="px-4 py-2 text-xs font-bold text-gray-500 uppercase tracking-wider mt-4">Email</div>
                    <SidebarButton label="Newsletter" isActive={activeTask === ContentCopyTask.EMAIL_NEWSLETTER} onClick={() => { setActiveCategory('email'); handleTaskChange(ContentCopyTask.EMAIL_NEWSLETTER); }} />
                    <SidebarButton label="Cold Outreach" isActive={activeTask === ContentCopyTask.EMAIL_COLD} onClick={() => { setActiveCategory('email'); handleTaskChange(ContentCopyTask.EMAIL_COLD); }} />
                </div>
            </div>

            {/* Main Area */}
            <div className="flex-1 p-8 overflow-y-auto custom-scrollbar">
                <div className="max-w-3xl mx-auto bg-gray-900/50 p-8 rounded-2xl border border-gray-700/50">
                    <div className="mb-8 border-b border-gray-700 pb-4">
                        <h2 className="text-2xl font-bold text-white">{activeTask.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</h2>
                        <p className="text-gray-400 mt-1">
                            {activeTask === ContentCopyTask.BLOG_FULL ? 'Generate a comprehensive, SEO-optimized blog post.' :
                             activeTask === ContentCopyTask.FRAMEWORK_AIDA ? 'Attention, Interest, Desire, Action marketing copy.' :
                             activeTask === ContentCopyTask.SOCIAL_THREAD ? 'Turn a topic into an engaging multi-post short thread.' :
                             'Fill in the details below to generate high-quality copy.'}
                        </p>
                    </div>
                    {renderForm()}
                </div>
            </div>
        </div>
    );
};

export default ContentCopyStudio;
