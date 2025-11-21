
import React, { useState, useCallback } from 'react';
import { analyzeYoutubeChannel } from '../services/geminiService';
import LoadingSpinner from './LoadingSpinner';
import { ChannelAnalysisResponse } from '../types';

type AnalysisTab = 'overview' | 'details' | 'seo';

const InfoRow: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
    <div className="py-3 sm:grid sm:grid-cols-3 sm:gap-4 border-b border-gray-200 last:border-b-0">
        <dt className="text-sm font-medium text-gray-500">{label}</dt>
        <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{value}</dd>
    </div>
);

const TabAnalyzeChannel: React.FC = () => {
    const [channelUrl, setChannelUrl] = useState('');
    const [analysisResponse, setAnalysisResponse] = useState<ChannelAnalysisResponse | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [activeTab, setActiveTab] = useState<AnalysisTab>('overview');

    const handleAnalyze = useCallback(async () => {
        if (!channelUrl) return;
        setIsLoading(true);
        setAnalysisResponse(null);
        try {
            const result = await analyzeYoutubeChannel(channelUrl);
            setAnalysisResponse(result);
            setActiveTab('overview');
        } catch (error) {
            console.error('Error analyzing channel:', error);
            alert('Không thể phân tích kênh. Vui lòng thử lại.');
        } finally {
            setIsLoading(false);
        }
    }, [channelUrl]);

    const renderTabs = () => (
        <div className="border-b border-gray-200 mb-4">
            <nav className="-mb-px flex space-x-6" aria-label="Tabs">
                <button
                    onClick={() => setActiveTab('overview')}
                    className={`${
                        activeTab === 'overview'
                            ? 'border-purple-600 text-purple-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}
                >
                    Tổng quan kênh
                </button>
                <button
                    onClick={() => setActiveTab('details')}
                    className={`${
                        activeTab === 'details'
                            ? 'border-purple-600 text-purple-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}
                >
                    Chi tiết kênh
                </button>
                <button
                    onClick={() => setActiveTab('seo')}
                    className={`${
                        activeTab === 'seo'
                            ? 'border-purple-600 text-purple-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}
                >
                    SEO YouTube
                </button>
            </nav>
        </div>
    );
    
    const renderContent = () => {
        if (!analysisResponse?.analysis) return null;
        const { analysis } = analysisResponse;
        const NOT_FOUND_MESSAGE = <span className="text-gray-400 italic">Không tìm thấy dữ liệu</span>;

        switch (activeTab) {
            case 'overview':
                return (
                    <dl>
                        <InfoRow label="Tên kênh" value={analysis.overview.name || NOT_FOUND_MESSAGE} />
                        <InfoRow label="Ngày tạo kênh" value={analysis.overview.creationDate || NOT_FOUND_MESSAGE} />
                        <InfoRow label="Số người đăng ký" value={analysis.overview.subscribers || NOT_FOUND_MESSAGE} />
                        <InfoRow label="Tổng lượt xem" value={analysis.overview.totalViews || NOT_FOUND_MESSAGE} />
                        <InfoRow label="Vị trí kênh" value={analysis.overview.location || NOT_FOUND_MESSAGE} />
                    </dl>
                );
            case 'details':
                 return (
                    <dl>
                        <InfoRow label="Số lượng video dài" value={analysis.details.longVideoCount?.toLocaleString() ?? NOT_FOUND_MESSAGE} />
                        <InfoRow label="Số lượng video ngắn" value={analysis.details.shortVideoCount?.toLocaleString() ?? NOT_FOUND_MESSAGE} />
                        <InfoRow label="Nội dung chính (video dài)" value={<p className="whitespace-pre-wrap">{analysis.details.longVideoContent || NOT_FOUND_MESSAGE}</p>} />
                        <InfoRow label="Nội dung chính (video ngắn)" value={<p className="whitespace-pre-wrap">{analysis.details.shortVideoContent || NOT_FOUND_MESSAGE}</p>} />
                        <InfoRow label="Ngày đăng gần nhất" value={analysis.details.latestUploadDate || NOT_FOUND_MESSAGE} />
                    </dl>
                );
            case 'seo':
                 return (
                    <dl>
                        <InfoRow label="Mô tả kênh" value={<p className="whitespace-pre-wrap">{analysis.seo.description || NOT_FOUND_MESSAGE}</p>} />
                        <InfoRow 
                            label="Thẻ từ khóa" 
                            value={
                                analysis.seo.keywords.length > 0 ? (
                                    <div className="flex flex-wrap gap-2">{analysis.seo.keywords.map((kw, i) => <span key={i} className="px-2 py-1 bg-gray-200 text-gray-800 text-xs rounded-full border border-gray-300">{kw}</span>)}</div>
                                ) : (
                                    NOT_FOUND_MESSAGE
                                )
                            } 
                        />
                        <InfoRow 
                            label="Hashtags thường dùng" 
                            value={
                                analysis.seo.hashtags.length > 0 ? (
                                    <div className="flex flex-wrap gap-2">{analysis.seo.hashtags.map((tag, i) => <span key={i} className="px-2 py-1 bg-blue-50 text-blue-600 text-xs rounded-full border border-blue-100">{tag}</span>)}</div>
                                ) : (
                                    NOT_FOUND_MESSAGE
                                )
                            }
                        />
                    </dl>
                );
            default:
                return null;
        }
    }


    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-red-600">Phân tích kênh đối thủ</h2>

            <div className="p-6 bg-white rounded-lg shadow-md border border-gray-200 space-y-4">
                <div>
                    <label htmlFor="channelUrl" className="block mb-2 font-semibold text-gray-700">Link kênh của đối thủ:</label>
                    <input
                        id="channelUrl"
                        type="url"
                        value={channelUrl}
                        onChange={(e) => setChannelUrl(e.target.value)}
                        placeholder="https://www.youtube.com/channel/..."
                        className="w-full p-3 bg-gray-50 rounded-md border border-gray-300 focus:ring-2 focus:ring-purple-500 text-gray-900"
                    />
                </div>
                
                <button
                    onClick={handleAnalyze}
                    disabled={isLoading || !channelUrl}
                    className="w-full bg-purple-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-purple-700 disabled:bg-gray-400 transform hover:scale-105 transition-transform duration-200"
                >
                    {isLoading ? 'Đang phân tích...' : 'Phân tích kênh'}
                </button>
            </div>

            {isLoading && <LoadingSpinner message="AI đang tìm kiếm và phân tích kênh đối thủ..." />}

            {analysisResponse && analysisResponse.analysis && (
                <div className="p-6 bg-white rounded-lg shadow-md border border-gray-200">
                    <h3 className="text-xl font-semibold mb-2 text-purple-700">Kết quả phân tích kênh: <span className="text-gray-900">{analysisResponse.analysis.overview.name || "Không rõ"}</span></h3>
                    <p className="text-xs text-gray-500 mb-4 italic">Lưu ý: Dữ liệu được tổng hợp từ các nguồn công khai trên web thông qua Google Search. Các trường "Không tìm thấy dữ liệu" là do không có thông tin xác thực.</p>
                    {renderTabs()}
                    <div className="mt-4">
                        {renderContent()}
                    </div>
                    
                    {analysisResponse.sources.length > 0 && (
                        <div className="mt-6 pt-4 border-t border-gray-200">
                             <h4 className="text-md font-semibold text-purple-700 mb-2">Nguồn dữ liệu tham khảo:</h4>
                             <ul className="list-disc list-inside space-y-1">
                                {analysisResponse.sources.map((source, index) => (
                                    <li key={index} className="text-sm text-gray-600">
                                        <a href={source.uri} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 hover:underline" title={source.uri}>
                                            {source.title || new URL(source.uri).hostname}
                                        </a>
                                    </li>
                                ))}
                             </ul>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default TabAnalyzeChannel;
