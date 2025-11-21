
import React, { useState, useCallback } from 'react';
import { analyzeVideo } from '../services/geminiService';
import LoadingSpinner from './LoadingSpinner';
import { type VideoAnalysisResult } from '../types';

const InfoRow: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
    <div className="py-3 sm:grid sm:grid-cols-3 sm:gap-4 border-b border-gray-200 last:border-b-0">
        <dt className="text-sm font-medium text-gray-500">{label}</dt>
        <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{value}</dd>
    </div>
);

const TabAnalyzeVideo: React.FC = () => {
    const [videoUrl, setVideoUrl] = useState('');
    const [analysisResult, setAnalysisResult] = useState<VideoAnalysisResult | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const NOT_FOUND_MESSAGE = <span className="text-gray-400 italic">Không tìm thấy dữ liệu</span>;

    const handleAnalyze = useCallback(async () => {
        if (!videoUrl) return;
        setIsLoading(true);
        setAnalysisResult(null);
        try {
            const result = await analyzeVideo(videoUrl);
            setAnalysisResult(result);
        } catch (error) {
            console.error('Error analyzing video:', error);
            alert('Không thể phân tích video. Vui lòng kiểm tra lại link hoặc thử lại sau.');
        } finally {
            setIsLoading(false);
        }
    }, [videoUrl]);

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-red-600">Phân tích video YouTube</h2>

            <div className="p-6 bg-white rounded-lg shadow-md border border-gray-200 space-y-4">
                <div>
                    <label htmlFor="videoUrl" className="block mb-2 font-semibold text-gray-700">Link video YouTube:</label>
                    <input
                        id="videoUrl"
                        type="url"
                        value={videoUrl}
                        onChange={(e) => setVideoUrl(e.target.value)}
                        placeholder="https://www.youtube.com/watch?v=..."
                        className="w-full p-3 bg-gray-50 rounded-md border border-gray-300 focus:ring-2 focus:ring-purple-500 text-gray-900"
                    />
                </div>
                <button
                    onClick={handleAnalyze}
                    disabled={isLoading || !videoUrl}
                    className="w-full bg-purple-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-purple-700 disabled:bg-gray-400 transform hover:scale-105 transition-transform duration-200"
                >
                    {isLoading ? 'Đang phân tích...' : 'Phân tích video'}
                </button>
            </div>

            {isLoading && <LoadingSpinner message="AI đang tìm kiếm và phân tích video..." />}

            {analysisResult && (
                <div className="p-6 bg-white rounded-lg shadow-md border border-gray-200 animate-fade-in">
                    <h3 className="text-xl font-semibold mb-4 text-purple-700">Kết quả phân tích video:</h3>
                    <dl>
                        <InfoRow label="Tiêu đề video" value={analysisResult.title || NOT_FOUND_MESSAGE} />
                        <InfoRow 
                            label="Mô tả video" 
                            value={
                                analysisResult.description ? (
                                    <p className="whitespace-pre-wrap bg-gray-50 p-3 rounded-md text-sm leading-relaxed border border-gray-200 text-gray-800">
                                        {analysisResult.description}
                                    </p>
                                ) : NOT_FOUND_MESSAGE
                            } 
                        />
                        <InfoRow 
                            label="Hashtags" 
                            value={
                                analysisResult.hashtags && analysisResult.hashtags.length > 0 ? (
                                    <div className="flex flex-wrap gap-2">{analysisResult.hashtags.map((tag, i) => <span key={i} className="px-2 py-1 bg-blue-50 text-blue-600 text-xs rounded-full border border-blue-100">{tag}</span>)}</div>
                                ) : (
                                    NOT_FOUND_MESSAGE
                                )
                            } 
                        />
                        <InfoRow 
                            label="Thẻ Tags" 
                            value={
                                analysisResult.tags && analysisResult.tags.length > 0 ? (
                                    <div className="flex flex-wrap gap-2">{analysisResult.tags.map((tag, i) => <span key={i} className="px-2 py-1 bg-gray-200 text-gray-800 text-xs rounded-full border border-gray-300">{tag}</span>)}</div>
                                ) : (
                                    NOT_FOUND_MESSAGE
                                )
                            }
                        />
                        <InfoRow label="Số lượt xem" value={analysisResult.viewCount || NOT_FOUND_MESSAGE} />
                        <InfoRow label="Ngày đăng" value={analysisResult.uploadDate || NOT_FOUND_MESSAGE} />
                        <InfoRow label="Nội dung video" value={<p className="whitespace-pre-wrap">{analysisResult.contentSummary || NOT_FOUND_MESSAGE}</p>} />
                    </dl>
                </div>
            )}
        </div>
    );
};

export default TabAnalyzeVideo;
