
import React, { useState, useCallback } from 'react';
import { suggestVideoIdeas, generateVideoDetails, generateThumbnailPrompt } from '../services/geminiService';
import { type VideoIdea, type VideoLength, type LanguageOption, type VideoMetaData, type ThumbnailStyle, type ThumbnailAspectRatio } from '../types';
import LoadingSpinner from './LoadingSpinner';
import CopyButton from './CopyButton';

const TabSuggestContent: React.FC = () => {
    const [channelDesc, setChannelDesc] = useState('');
    const [videoLength, setVideoLength] = useState<VideoLength>('long');
    const [language, setLanguage] = useState<LanguageOption>('vietnamese');
    const [ideas, setIdeas] = useState<VideoIdea[]>([]);
    const [loading, setLoading] = useState(false);
    
    const [selectedIdea, setSelectedIdea] = useState<string | null>(null);
    const [metaData, setMetaData] = useState<VideoMetaData | null>(null);
    const [metaLoading, setMetaLoading] = useState(false);

    const [thumbnailStyle, setThumbnailStyle] = useState<ThumbnailStyle>('Modern Realistic');
    const [thumbnailRatio, setThumbnailRatio] = useState<ThumbnailAspectRatio>('16:9');
    const [thumbnailPrompt, setThumbnailPrompt] = useState<string>('');
    const [thumbLoading, setThumbLoading] = useState(false);

    const handleSuggestIdeas = useCallback(async () => {
        if (!channelDesc) return;
        setLoading(true);
        setIdeas([]);
        setSelectedIdea(null);
        setMetaData(null);
        setThumbnailPrompt('');
        try {
            const result = await suggestVideoIdeas(channelDesc, videoLength, language);
            setIdeas(result);
        } catch (error) {
            console.error("Error suggesting ideas:", error);
            alert("Failed to suggest ideas.");
        } finally {
            setLoading(false);
        }
    }, [channelDesc, videoLength, language]);

    const handleSelectIdea = useCallback(async (idea: string) => {
        setSelectedIdea(idea);
        setMetaData(null);
        setThumbnailPrompt('');
        setMetaLoading(true);
        try {
            const data = await generateVideoDetails(idea, channelDesc, language);
            setMetaData(data);
        } catch (error) {
            console.error("Error generating metadata:", error);
            alert("Failed to generate video details.");
        } finally {
            setMetaLoading(false);
        }
    }, [channelDesc, language]);

    const handleGenerateThumbnail = useCallback(async () => {
        if (!metaData) return;
        setThumbLoading(true);
        try {
            const prompt = await generateThumbnailPrompt(metaData.title, metaData.description, thumbnailStyle, thumbnailRatio);
            setThumbnailPrompt(prompt);
        } catch (error) {
            console.error("Error generating thumbnail prompt:", error);
            alert("Failed to generate thumbnail prompt.");
        } finally {
            setThumbLoading(false);
        }
    }, [metaData, thumbnailStyle, thumbnailRatio]);

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-red-600">Gợi ý nội dung video</h2>
            
            {/* Input Section */}
            <div className="p-6 bg-white rounded-lg shadow-md border border-gray-200 space-y-4">
                <div>
                    <label className="block font-semibold text-gray-700 mb-2">Mô tả kênh của bạn:</label>
                    <textarea
                        value={channelDesc}
                        onChange={(e) => setChannelDesc(e.target.value)}
                        placeholder="Vd: Kênh review đồ công nghệ, so sánh điện thoại..."
                        className="w-full p-3 bg-gray-50 rounded-md border border-gray-300 focus:ring-2 focus:ring-purple-500 text-gray-900"
                        rows={3}
                    />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block font-semibold text-gray-700 mb-2">Loại video:</label>
                        <select 
                            value={videoLength} 
                            onChange={(e) => setVideoLength(e.target.value as VideoLength)}
                            className="w-full p-2 bg-gray-50 rounded-md border border-gray-300 text-gray-900"
                        >
                            <option value="long">Video dài (trên 5 phút)</option>
                            <option value="short">Video ngắn (Shorts/TikTok)</option>
                        </select>
                    </div>
                    <div>
                        <label className="block font-semibold text-gray-700 mb-2">Ngôn ngữ:</label>
                        <select 
                            value={language} 
                            onChange={(e) => setLanguage(e.target.value as LanguageOption)}
                            className="w-full p-2 bg-gray-50 rounded-md border border-gray-300 text-gray-900"
                        >
                            <option value="vietnamese">Tiếng Việt</option>
                            <option value="english">Tiếng Anh (kèm dịch)</option>
                        </select>
                    </div>
                </div>

                <button 
                    onClick={handleSuggestIdeas}
                    disabled={loading || !channelDesc}
                    className="w-full bg-purple-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-purple-700 disabled:bg-gray-400 transform hover:scale-105 transition-transform"
                >
                    {loading ? 'Đang suy nghĩ...' : 'Gợi ý ý tưởng'}
                </button>
            </div>

            {/* Ideas Grid - Simplified Layout (Matching Channel Names Style) */}
            {ideas.length > 0 && (
                <div className="animate-fade-in">
                    <h3 className="text-xl font-bold mb-4 text-gray-800 flex items-center">
                        <span className="bg-purple-100 text-purple-700 p-2 rounded-lg mr-2">
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                            </svg>
                        </span>
                        Ý tưởng video đề xuất ({ideas.length})
                    </h3>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[600px] overflow-y-auto p-1 custom-scrollbar">
                        {ideas.map((ideaObj, idx) => (
                            <button
                                key={idx}
                                onClick={() => handleSelectIdea(ideaObj.idea)}
                                className={`p-3 text-left rounded-md border transition-all duration-200 w-full flex flex-col gap-1 h-full ${
                                    selectedIdea === ideaObj.idea
                                    ? 'bg-purple-100 border-purple-500 text-purple-900 ring-1 ring-purple-500 shadow-sm'
                                    : 'bg-gray-50 border-gray-200 text-gray-900 hover:bg-purple-50 hover:border-purple-300 hover:text-purple-700'
                                }`}
                            >
                                <div className="font-semibold text-sm leading-snug">
                                    {idx + 1}. {ideaObj.idea}
                                </div>
                                {ideaObj.translation && (
                                    <div className="text-xs text-gray-500 italic mt-1 pt-1 border-t border-gray-200/60">
                                        Tham khảo: {ideaObj.translation}
                                    </div>
                                )}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Metadata & Thumbnail Section */}
            {metaLoading && <LoadingSpinner message="Đang viết tiêu đề, mô tả và tìm từ khóa..." />}
            
            {metaData && !metaLoading && (
                <div className="space-y-6 animate-fade-in">
                    <div className="p-6 bg-white rounded-lg shadow-md border border-gray-200 space-y-6">
                        <h3 className="text-2xl font-bold text-gray-800 border-b pb-2">Chi tiết Video</h3>
                        
                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <label className="font-semibold text-gray-700">Tiêu đề:</label>
                                <CopyButton text={metaData.title} />
                            </div>
                            <p className="p-3 bg-gray-50 rounded border border-gray-300 text-gray-900 font-medium text-lg">{metaData.title}</p>
                            {metaData.titleTranslation && (
                                <div className="mt-1 pl-3 text-sm text-gray-500 italic border-l-2 border-gray-300">
                                    Tham khảo: {metaData.titleTranslation}
                                </div>
                            )}
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <label className="font-semibold text-gray-700">Mô tả:</label>
                                <CopyButton text={metaData.description} />
                            </div>
                            <p className="p-3 bg-gray-50 rounded border border-gray-300 text-gray-900 whitespace-pre-wrap h-64 overflow-y-auto custom-scrollbar">{metaData.description}</p>
                             {metaData.descriptionTranslation && (
                                <div className="mt-4">
                                    <label className="font-semibold text-gray-500 text-sm mb-1 block">Bản dịch mô tả (Tham khảo):</label>
                                    <p className="p-3 bg-gray-100 rounded border border-gray-200 text-gray-600 whitespace-pre-wrap h-48 overflow-y-auto italic text-sm custom-scrollbar">{metaData.descriptionTranslation}</p>
                                </div>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <div className="flex justify-between items-center">
                                    <label className="font-semibold text-gray-700">Hashtags:</label>
                                    <CopyButton text={metaData.hashtags.join(' ')} />
                                </div>
                                <div className="p-3 bg-gray-50 rounded border border-gray-300 text-blue-600 text-sm h-24 overflow-y-auto custom-scrollbar">
                                    {metaData.hashtags.join(' ')}
                                </div>
                            </div>
                            <div className="space-y-2">
                                <div className="flex justify-between items-center">
                                    <label className="font-semibold text-gray-700">Tags (Từ khóa):</label>
                                    <CopyButton text={metaData.keywords.join(', ')} />
                                </div>
                                <div className="p-3 bg-gray-50 rounded border border-gray-300 text-gray-800 text-sm h-24 overflow-y-auto custom-scrollbar">
                                    {metaData.keywords.join(', ')}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Thumbnail Generator */}
                    <div className="p-6 bg-white rounded-lg shadow-md border border-gray-200 space-y-4">
                         <h3 className="text-xl font-bold text-gray-800">Tạo Prompt cho Thumbnail</h3>
                         <div className="flex flex-wrap gap-4">
                            <div className="flex-1 min-w-[200px]">
                                <label className="block font-semibold text-gray-700 mb-1">Phong cách:</label>
                                <select 
                                    value={thumbnailStyle}
                                    onChange={(e) => setThumbnailStyle(e.target.value as ThumbnailStyle)}
                                    className="w-full p-2 bg-gray-50 border border-gray-300 rounded text-gray-900"
                                >
                                    <option value="Modern Realistic">Chân thực hiện đại (Modern Realistic)</option>
                                    <option value="Prehistoric Realistic">Chân thực tiền sử (Prehistoric Realistic)</option>
                                    <option value="Cinematic Realistic">Chân thực điện ảnh (Cinematic Realistic)</option>
                                    <option value="Minimalist">Tối giản (Minimalist)</option>
                                    <option value="Cartoon">Hoạt hình (Cartoon)</option>
                                    <option value="Vibrant">Rực rỡ (Vibrant)</option>
                                    <option value="2D Painting">Vẽ 2D (2D Painting)</option>
                                </select>
                            </div>
                            <div className="flex-1 min-w-[200px]">
                                <label className="block font-semibold text-gray-700 mb-1">Tỉ lệ:</label>
                                <select 
                                    value={thumbnailRatio}
                                    onChange={(e) => setThumbnailRatio(e.target.value as ThumbnailAspectRatio)}
                                    className="w-full p-2 bg-gray-50 border border-gray-300 rounded text-gray-900"
                                >
                                    <option value="16:9">16:9 (Ngang)</option>
                                    <option value="9:16">9:16 (Dọc)</option>
                                    <option value="1:1">1:1 (Vuông)</option>
                                </select>
                            </div>
                             <button 
                                onClick={handleGenerateThumbnail}
                                disabled={thumbLoading}
                                className="self-end bg-indigo-600 text-white font-bold py-2 px-6 rounded hover:bg-indigo-700 disabled:bg-gray-400 h-10"
                            >
                                {thumbLoading ? 'Đang tạo...' : 'Tạo Prompt'}
                            </button>
                         </div>

                         {thumbnailPrompt && (
                             <div className="mt-4 space-y-2 animate-fade-in">
                                 <div className="flex justify-between items-center">
                                    <label className="font-semibold text-gray-700">Prompt (Tiếng Anh - Dùng cho Midjourney/DALL-E):</label>
                                    <CopyButton text={thumbnailPrompt} />
                                </div>
                                <p className="p-3 bg-gray-800 text-green-400 rounded font-mono text-sm border border-gray-700">{thumbnailPrompt}</p>
                             </div>
                         )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default TabSuggestContent;
