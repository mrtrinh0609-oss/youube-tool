
import React, { useState, useCallback } from 'react';
import { generateChannelNames, generateChannelDetails, generateImage } from '../services/geminiService';
import { type ChannelDetails, type ChannelType } from '../types';
import LoadingSpinner from './LoadingSpinner';
import CopyButton from './CopyButton';

const DownloadIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
);

const RegenerateIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h5M20 20v-5h-5M4 4a14.95 14.95 0 0113.921 8.653M20 20a14.95 14.95 0 01-13.921-8.653" />
    </svg>
);

const TabCreateChannel: React.FC = () => {
    const [topic, setTopic] = useState('');
    const [channelType, setChannelType] = useState<ChannelType>('vietnamese');
    const [names, setNames] = useState<(string | { name: string; translation: string })[]>([]);
    const [selectedChannel, setSelectedChannel] = useState<ChannelDetails | null>(null);
    const [isLoadingNames, setIsLoadingNames] = useState(false);
    const [isLoadingDetails, setIsLoadingDetails] = useState(false);
    const [isLoadingAvatar, setIsLoadingAvatar] = useState(false);
    const [isLoadingBanner, setIsLoadingBanner] = useState(false);

    const handleGenerateNames = useCallback(async () => {
        if (!topic) return;
        setIsLoadingNames(true);
        setSelectedChannel(null);
        setNames([]);
        try {
            const result = await generateChannelNames(topic, channelType);
            setNames(result);
        } catch (error) {
            console.error('Error generating channel names:', error);
            alert('Failed to generate channel names.');
        } finally {
            setIsLoadingNames(false);
        }
    }, [topic, channelType]);

    const handleNameSelect = useCallback(async (name: string) => {
        setIsLoadingDetails(true);
        setSelectedChannel(null);
        try {
            const details = await generateChannelDetails(name, topic, channelType);
            const newChannel: ChannelDetails = {
                id: crypto.randomUUID(), // Use a globally unique ID
                name,
                topic,
                ...details,
                avatarUrl: '',
                bannerUrl: ''
            };
            setSelectedChannel(newChannel);
        } catch (error) {
            console.error('Error generating channel details:', error);
            alert('Failed to generate channel details.');
        } finally {
            setIsLoadingDetails(false);
        }
    }, [topic, channelType]);

    const handleGenerateImage = async (type: 'avatar' | 'banner') => {
        if (!selectedChannel) return;
        
        const prompt = type === 'avatar' 
            ? `Minimalist, abstract, vector-style logo for a YouTube channel named "${selectedChannel.name}" about ${selectedChannel.topic}. The image must not contain any text, letters, or words.`
            : `Visually appealing, abstract, thematic YouTube channel banner for a channel about ${selectedChannel.topic}. The image must be purely graphical and must not contain any text, words, letters, or characters in any language.`;
        const aspectRatio = type === 'avatar' ? '1:1' : '16:9';
        
        if (type === 'avatar') setIsLoadingAvatar(true);
        else setIsLoadingBanner(true);

        try {
            const imageUrl = await generateImage(prompt, aspectRatio);
            setSelectedChannel(prev => prev ? { ...prev, [type === 'avatar' ? 'avatarUrl' : 'bannerUrl']: imageUrl } : null);
        } catch (error) {
            console.error(`Error generating ${type}:`, error);
            alert(`Failed to generate ${type}.`);
        } finally {
            if (type === 'avatar') setIsLoadingAvatar(false);
            else setIsLoadingBanner(false);
        }
    };

    const handleDownloadImage = (url: string, filename: string) => {
        if (!url) return;
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleDownloadTxt = () => {
        if (!selectedChannel) {
            alert("Không có thông tin kênh để tải xuống.");
            return;
        }

        try {
            const content = `==================== THÔNG TIN KÊNH YOUTUBE ====================\n\n` +
                          `Tên kênh: ${selectedChannel.name}\n` +
                          `Chủ đề: ${selectedChannel.topic}\n\n` +
                          `-------------------- MÔ TẢ KÊNH --------------------\n${selectedChannel.description}\n\n` +
                          `-------------------- HASHTAGS --------------------\n${selectedChannel.hashtags.join(' ')}\n\n` +
                          `-------------------- THẺ TỪ KHÓA --------------------\n${selectedChannel.keywords.join(', ')}\n`;

            const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `${selectedChannel.name}_channel_info.txt`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

        } catch (error) {
            console.error("Error creating txt file:", error);
            alert("Đã xảy ra lỗi khi tạo file .txt.");
        }
    };

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-red-600">Tạo kênh YouTube</h2>
            
            <div className="p-6 bg-white rounded-lg shadow-md space-y-4 border border-gray-200">
                <div className="flex items-center space-x-4">
                    <label className="font-semibold text-gray-700">Loại kênh:</label>
                    <div className="flex gap-4">
                        <label className="flex items-center space-x-2 cursor-pointer">
                            <input type="radio" name="channelType" value="vietnamese" checked={channelType === 'vietnamese'} onChange={() => setChannelType('vietnamese')} className="form-radio h-5 w-5 text-purple-600 bg-gray-100 border-gray-300 focus:ring-purple-500" />
                            <span className="text-gray-700">Việt Nam</span>
                        </label>
                        <label className="flex items-center space-x-2 cursor-pointer">
                            <input type="radio" name="channelType" value="foreign" checked={channelType === 'foreign'} onChange={() => setChannelType('foreign')} className="form-radio h-5 w-5 text-purple-600 bg-gray-100 border-gray-300 focus:ring-purple-500" />
                            <span className="text-gray-700">Nước ngoài (có dịch tiếng Việt)</span>
                        </label>
                    </div>
                </div>
                <div className="flex flex-col sm:flex-row items-center gap-4">
                    <textarea 
                        id="topic"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        placeholder="Mô tả ngắn gọn chủ đề kênh..."
                        className="flex-grow w-full p-3 bg-gray-50 rounded-md border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition text-gray-900 placeholder-gray-400"
                        rows={2}
                    />
                    <button 
                        onClick={handleGenerateNames}
                        disabled={isLoadingNames || !topic}
                        className="w-full sm:w-auto bg-purple-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-purple-700 disabled:bg-gray-400 transform hover:scale-105 transition-transform duration-200 shrink-0"
                    >
                        {isLoadingNames ? 'Đang tìm...' : 'Gợi ý kênh'}
                    </button>
                </div>
            </div>
            
            {isLoadingNames && <LoadingSpinner message="Đang tạo tên kênh..."/>}

            {names.length > 0 && (
                <div className="p-6 bg-white rounded-lg shadow-md border border-gray-200">
                    <h3 className="text-xl font-semibold mb-4 text-purple-700">Chọn một tên kênh để xem chi tiết:</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {names.map((nameObj, index) => {
                            const isString = typeof nameObj === 'string';
                            const name = isString ? nameObj : nameObj.name;
                            const translation = isString ? null : nameObj.translation;
                            
                            return (
                                <button 
                                    key={index}
                                    onClick={() => handleNameSelect(name)} 
                                    className="p-3 text-left bg-gray-50 border border-gray-200 rounded-md hover:bg-purple-50 hover:border-purple-300 hover:text-purple-700 transition-all duration-200 w-full"
                                >
                                    <span className="font-semibold text-gray-900">{index + 1}. {name}</span>
                                    {translation && <span className="block text-sm text-gray-500 italic">Tham khảo: {translation}</span>}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {isLoadingDetails && <LoadingSpinner message="Đang tạo chi tiết kênh..."/>}
            
            {selectedChannel && (
                <div className="p-6 bg-white rounded-lg shadow-md space-y-6 animate-fade-in border border-gray-200">
                    <h3 className="text-2xl font-bold text-purple-700">{selectedChannel.name}</h3>
                    
                    <div>
                        <h4 className="font-semibold text-lg mb-2 text-gray-800">Ảnh bìa & Avatar:</h4>
                        <div className="flex flex-col md:flex-row gap-6 items-start">
                            {/* Avatar Section (Left) */}
                            <div className="flex-shrink-0 space-y-2 flex flex-col items-center">
                                <span className="block text-sm font-medium text-gray-500">Avatar (1:1)</span>
                                <div className="w-36 h-36 rounded-full bg-gray-100 border border-gray-300 flex items-center justify-center relative">
                                    {isLoadingAvatar ? <LoadingSpinner message="Đang tạo..."/> : (
                                        selectedChannel.avatarUrl ? (
                                            <img src={selectedChannel.avatarUrl} alt="Avatar" className="w-full h-full object-cover rounded-full shadow-sm"/>
                                        ) : (
                                            <button onClick={() => handleGenerateImage('avatar')} className="bg-purple-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-purple-700 transform hover:scale-105 transition-transform duration-200 shadow">
                                                Tạo Avatar
                                            </button>
                                        )
                                    )}
                                </div>
                                {selectedChannel.avatarUrl && !isLoadingAvatar && (
                                    <div className="flex items-center gap-2">
                                        <button onClick={() => handleGenerateImage('avatar')} className="flex items-center gap-1.5 bg-gray-200 hover:bg-purple-100 text-gray-700 hover:text-purple-700 text-xs font-bold py-1 px-3 rounded-lg transition-colors border border-gray-300" title="Tạo lại">
                                            <RegenerateIcon />
                                            <span>Tạo lại</span>
                                        </button>
                                        <button onClick={() => handleDownloadImage(selectedChannel.avatarUrl, `${selectedChannel.name}_avatar.jpeg`)} className="flex items-center gap-1.5 bg-gray-200 hover:bg-purple-100 text-gray-700 hover:text-purple-700 text-xs font-bold py-1 px-3 rounded-lg transition-colors border border-gray-300" title="Tải xuống">
                                            <DownloadIcon />
                                            <span>Tải xuống</span>
                                        </button>
                                    </div>
                                )}
                            </div>
                             {/* Banner Section (Right) */}
                            <div className="flex-grow w-full space-y-2 flex flex-col">
                                 <span className="block text-sm font-medium text-gray-500 text-center md:text-left">Ảnh bìa (16:9)</span>
                                <div className="w-full aspect-video rounded-lg bg-gray-100 border border-gray-300 flex items-center justify-center relative">
                                    {isLoadingBanner ? <LoadingSpinner message="Đang tạo..."/> : (
                                        selectedChannel.bannerUrl ? (
                                            <img src={selectedChannel.bannerUrl} alt="Banner" className="w-full h-full object-cover rounded-lg shadow-sm"/>
                                        ) : (
                                            <button onClick={() => handleGenerateImage('banner')} className="bg-purple-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-purple-700 transform hover:scale-105 transition-transform duration-200 shadow">
                                                Tạo ảnh bìa
                                            </button>
                                        )
                                    )}
                                </div>
                                {selectedChannel.bannerUrl && !isLoadingBanner && (
                                    <div className="flex justify-center items-center gap-2 mt-2">
                                        <button onClick={() => handleGenerateImage('banner')} className="flex items-center gap-1.5 bg-gray-200 hover:bg-purple-100 text-gray-700 hover:text-purple-700 text-xs font-bold py-1 px-3 rounded-lg transition-colors border border-gray-300" title="Tạo lại">
                                            <RegenerateIcon />
                                            <span>Tạo lại</span>
                                        </button>
                                        <button onClick={() => handleDownloadImage(selectedChannel.bannerUrl, `${selectedChannel.name}_banner.jpeg`)} className="flex items-center gap-1.5 bg-gray-200 hover:bg-purple-100 text-gray-700 hover:text-purple-700 text-xs font-bold py-1 px-3 rounded-lg transition-colors border border-gray-300" title="Tải xuống">
                                            <DownloadIcon />
                                            <span>Tải xuống</span>
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                    
                    <div>
                        <div className="flex justify-between items-center mb-2">
                            <h4 className="font-semibold text-lg text-gray-800">Mô tả kênh:</h4>
                            <CopyButton text={selectedChannel.description} />
                        </div>
                        <p className="bg-gray-50 p-3 rounded-md whitespace-pre-wrap border border-gray-200 text-gray-800">{selectedChannel.description}</p>
                    </div>
                    
                    <div>
                        <div className="flex justify-between items-center mb-2">
                            <h4 className="font-semibold text-lg text-gray-800">Hashtags:</h4>
                            <CopyButton text={selectedChannel.hashtags.join(' ')} />
                        </div>
                        <p className="bg-gray-50 p-3 rounded-md border border-gray-200 text-blue-600 font-medium">{selectedChannel.hashtags.join(' ')}</p>
                    </div>

                    <div>
                        <div className="flex justify-between items-center mb-2">
                            <h4 className="font-semibold text-lg text-gray-800">Thẻ từ khóa:</h4>
                            <CopyButton text={selectedChannel.keywords.join(', ')} />
                        </div>
                        <p className="bg-gray-50 p-3 rounded-md border border-gray-200 text-gray-800">{selectedChannel.keywords.join(', ')}</p>
                    </div>

                    <div className="mt-8 pt-6 border-t border-gray-200 flex">
                        <button
                            onClick={handleDownloadTxt}
                            className="flex-1 bg-green-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-green-700 disabled:bg-gray-400 transform hover:scale-105 transition-transform duration-200 shadow"
                            disabled={!selectedChannel}
                        >
                            Tải xuống (.TXT)
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TabCreateChannel;
