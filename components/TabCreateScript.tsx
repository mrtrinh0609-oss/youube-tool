
import React, { useState, useCallback } from 'react';
import { createScript, analyzeScriptForScenes, analyzeScriptForCharacters } from '../services/geminiService';
import { type LanguageOption, type VideoDuration, type ScriptAnalysisScene, type CharacterProfile, DialogueInfo } from '../types';
import LoadingSpinner from './LoadingSpinner';
import CopyButton from './CopyButton';

const characterStyleOptions = [
    { label: 'Hiện thực hiện đại', value: 'Modern realistic style, photorealistic, high detail, sharp focus, contemporary clothing and environment' },
    { label: 'Hiện thực tiền sử', value: 'Prehistoric realistic style, photorealistic, high detail, sharp focus, primitive clothing, stone age environment, earthy tones' },
    { label: 'Hiện thực điện ảnh', value: 'Cinematic realistic style, photorealistic, high detail, dramatic lighting, epic feel, film still quality' },
    { label: 'Hoạt hình 3D Pixar', value: '3D animation, Pixar style, vibrant colors, expressive characters' },
    { label: 'Anime', value: 'Anime style, Ghibli inspired, beautiful hand-drawn aesthetic' },
    { label: 'Tranh vẽ 2D', value: '2D digital painting, illustrative, concept art style' },
];

const TabCreateScript: React.FC = () => {
    // Inputs
    const [scriptMode, setScriptMode] = useState<'auto' | 'original'>('auto');
    const [idea, setIdea] = useState(''); // Also holds the original script
    const [language, setLanguage] = useState<LanguageOption>('vietnamese');
    const [videoDuration, setVideoDuration] = useState<VideoDuration>('1-3 minutes');
    const [characterStyle, setCharacterStyle] = useState(characterStyleOptions[0].value);

    // Results
    const [script, setScript] = useState<string>('');
    const [scriptAnalysis, setScriptAnalysis] = useState<ScriptAnalysisScene[]>([]);
    const [characterProfiles, setCharacterProfiles] = useState<CharacterProfile[]>([]);
    
    // Loading states
    const [isLoading, setIsLoading] = useState(false);
    
    const resetResults = () => {
        setScript('');
        setCharacterProfiles([]);
        setScriptAnalysis([]);
    };

    const handleGenerateAndAnalyze = useCallback(async () => {
        if (!idea) return;
        resetResults();
        setIsLoading(true);
        try {
            // Step 1: Create Script
            let finalScript: string;
            if (scriptMode === 'auto') {
                finalScript = await createScript(idea, language, videoDuration);
            } else {
                finalScript = idea; // Use the pasted content as the script
            }

            // Step 2: Analyze Characters
            const characters = await analyzeScriptForCharacters(finalScript, characterStyle, language);
            
            // Step 3: Analyze Script into Scenes
            const scenes = await analyzeScriptForScenes(finalScript, characters, language);

            // Set all results at once after completion
            setScript(finalScript);
            setCharacterProfiles(characters);
            setScriptAnalysis(scenes);

        } catch (error) {
            console.error('Error in generation and analysis process:', error);
            alert('Đã xảy ra lỗi trong quá trình xử lý tự động.');
        } finally {
            setIsLoading(false);
        }
    }, [idea, language, videoDuration, scriptMode, characterStyle]);
    
    const formatSceneForCopy = (scene: ScriptAnalysisScene): string => {
        let dialogueText = 'Không có lời thoại.';
        if (scene.dialogues && scene.dialogues.length > 0) {
            dialogueText = scene.dialogues.map(d => 
                `Nhân vật: ${d.character}\n` +
                (d.characterPrompt ? `Prompt nhân vật: ${d.characterPrompt}\n` : '') +
                `Giọng đọc: ${d.tone}\n` +
                `Ngôn ngữ: ${d.language}\n` +
                `Lời thoại: ${d.line}`
            ).join('\n\n');
        }
    
        return `Bối cảnh: ${scene.context}\n` +
               `Góc quay: ${scene.cameraAngle}\n\n` +
               `Lời thoại:\n${dialogueText}`;
    };

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-red-600">Tạo kịch bản & Phân tích chi tiết</h2>

            {/* Input Section */}
            <div className="p-6 bg-white rounded-lg shadow-md border border-gray-200 space-y-4">
                <h3 className="text-xl font-semibold text-purple-700 border-b border-gray-200 pb-2">Cung cấp Kịch bản & Tùy chọn</h3>
                
                <div className="flex gap-4 p-2 bg-gray-100 rounded-md">
                    <label className="flex-1 text-center py-2 rounded-md cursor-pointer transition-colors font-semibold text-gray-700" style={{backgroundColor: scriptMode === 'auto' ? '#e9d5ff' : 'transparent', color: scriptMode === 'auto' ? '#6b21a8' : 'inherit'}}>
                        <input type="radio" name="scriptMode" value="auto" checked={scriptMode === 'auto'} onChange={() => setScriptMode('auto')} className="sr-only" />
                        Tạo kịch bản tự động
                    </label>
                    <label className="flex-1 text-center py-2 rounded-md cursor-pointer transition-colors font-semibold text-gray-700" style={{backgroundColor: scriptMode === 'original' ? '#e9d5ff' : 'transparent', color: scriptMode === 'original' ? '#6b21a8' : 'inherit'}}>
                        <input type="radio" name="scriptMode" value="original" checked={scriptMode === 'original'} onChange={() => setScriptMode('original')} className="sr-only" />
                        Lấy kịch bản gốc
                    </label>
                </div>

                {scriptMode === 'auto' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="font-semibold mb-2 block text-gray-700">Ngôn ngữ:</label>
                            <select name="scriptLang" value={language} onChange={(e) => setLanguage(e.target.value as LanguageOption)} className="w-full p-2 bg-gray-50 rounded-md border border-gray-300 focus:ring-2 focus:ring-purple-500 text-gray-900">
                                <option value="vietnamese">Tiếng Việt</option>
                                <option value="english">Tiếng Anh</option>
                            </select>
                        </div>
                        <div>
                            <label htmlFor="videoDuration" className="font-semibold mb-2 block text-gray-700">Thời lượng video (ước tính):</label>
                            <select id="videoDuration" value={videoDuration} onChange={e => setVideoDuration(e.target.value as VideoDuration)} className="w-full p-2 bg-gray-50 rounded-md border border-gray-300 focus:ring-2 focus:ring-purple-500 text-gray-900">
                                <option value="Under 1 minute">Dưới 1 phút (Shorts)</option>
                                <option value="1-3 minutes">1-3 phút</option>
                                <option value="3-5 minutes">3-5 phút</option>
                                <option value="5-10 minutes">5-10 phút</option>
                            </select>
                        </div>
                    </div>
                )}
                
                <div>
                    <label htmlFor="characterStyle" className="font-semibold mb-2 block text-gray-700">Phong cách nghệ thuật cho nhân vật:</label>
                    <select id="characterStyle" value={characterStyle} onChange={e => setCharacterStyle(e.target.value)} className="w-full p-2 bg-gray-50 rounded-md border border-gray-300 focus:ring-2 focus:ring-purple-500 text-gray-900">
                        {characterStyleOptions.map(option => (<option key={option.value} value={option.value}>{option.label}</option>))}
                    </select>
                </div>

                <div>
                    <label htmlFor="idea" className="block mb-2 font-semibold text-gray-700">
                        {scriptMode === 'auto' ? 'Nhập gợi ý, ý tưởng kịch bản:' : 'Dán kịch bản gốc của bạn vào đây:'}
                    </label>
                    <textarea id="idea" value={idea} onChange={(e) => setIdea(e.target.value)}
                        placeholder={scriptMode === 'auto' ? 'Ví dụ: Hướng dẫn 5 cách để có một video YouTube triệu view...' : 'Dán toàn bộ kịch bản...'}
                        className="w-full p-3 bg-gray-50 rounded-md border border-gray-300 focus:ring-2 focus:ring-purple-500 text-gray-900 placeholder-gray-400"
                        rows={6}
                    />
                </div>
                <button onClick={handleGenerateAndAnalyze} disabled={isLoading || !idea} className="w-full bg-purple-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-purple-700 disabled:bg-gray-400 transform hover:scale-105 transition-transform duration-200">
                    {isLoading ? 'AI đang xử lý...' : 'Tạo & Phân tích toàn bộ'}
                </button>
            </div>
            
            {isLoading && <LoadingSpinner message="AI đang sáng tác kịch bản, phân tích nhân vật và chia cảnh..." />}

             {/* Combined Results Display */}
             {!isLoading && script && (
                <div className="space-y-6">
                    {/* Script Display */}
                    <div className="p-6 bg-white rounded-lg shadow-md border border-gray-200 space-y-4">
                        <h3 className="text-xl font-semibold text-purple-700 mb-2">Kết quả kịch bản:</h3>
                        <div className="bg-gray-50 p-4 rounded-md whitespace-pre-wrap max-h-[40vh] overflow-y-auto border border-gray-200 text-gray-800">{script}</div>
                    </div>

                    {/* Characters Display */}
                    <div className="p-6 bg-white rounded-lg shadow-md border border-gray-200 space-y-4">
                        {characterProfiles.length > 0 ? (
                            <>
                                <h3 className="text-xl font-semibold text-purple-700">Hồ sơ nhân vật:</h3>
                                <div className="space-y-4">
                                    {characterProfiles.map(char => (
                                        <div key={char.name} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                                            <h4 className="text-lg font-bold text-purple-700">{char.name}</h4>
                                            <p className="mt-1 text-gray-700">{char.description}</p>
                                            <div className="mt-3">
                                                <div className="flex justify-between items-center mb-1">
                                                    <h5 className="text-sm font-semibold text-gray-600">Prompt hình ảnh:</h5>
                                                    <CopyButton text={char.imagePrompt} />
                                                </div>
                                                <p className="p-2 bg-white border border-gray-300 rounded-md whitespace-pre-wrap font-mono text-sm text-green-700">{char.imagePrompt}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </>
                        ) : (
                            <p className="text-center text-gray-500">Không tìm thấy nhân vật nào trong kịch bản.</p>
                        )}
                    </div>

                    {/* Scene Analysis Display */}
                    {scriptAnalysis.length > 0 && (
                        <div className="p-6 bg-white rounded-lg shadow-md border border-gray-200 space-y-4">
                            <h3 className="text-xl font-semibold text-purple-700">Kết quả phân tích kịch bản ({scriptAnalysis.length} phân cảnh):</h3>
                             <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                                {scriptAnalysis.map(scene => (
                                    <div key={scene.sceneNumber} className="p-4 bg-gray-50 rounded-lg border border-gray-200 relative">
                                        <div className="absolute top-2 right-2 z-10">
                                            <CopyButton text={formatSceneForCopy(scene)} />
                                        </div>
                                        <h4 className="font-bold text-purple-700 mb-2">Phân cảnh {scene.sceneNumber}</h4>
                                        <p><strong className="font-semibold text-gray-800">Bối cảnh chi tiết:</strong> <span className="text-gray-700">{scene.context}</span></p>
                                        <p><strong className="font-semibold text-gray-800">Góc quay chi tiết:</strong> <span className="text-gray-700">{scene.cameraAngle}</span></p>
                                        <div>
                                            <strong className="font-semibold text-gray-800">Lời thoại:</strong>
                                            {scene.dialogues.length > 0 ? (
                                                <div className="pl-4 mt-1 space-y-2">
                                                    {scene.dialogues.map((dialogue, index) => (
                                                        <div key={index} className="border-l-2 border-purple-400 pl-3 py-1">
                                                            <p><strong className="font-semibold text-gray-600">Nhân vật:</strong> <span className="text-gray-800">{dialogue.character}</span></p>
                                                            <p><strong className="font-semibold text-gray-600">Giọng đọc:</strong> <span className="text-gray-800">{dialogue.tone}</span></p>
                                                            <p><strong className="font-semibold text-gray-600">Ngôn ngữ:</strong> <span className="text-gray-800">{dialogue.language}</span></p>
                                                            <p className="italic text-gray-800">"{dialogue.line}"</p>
                                                            {dialogue.characterPrompt && (
                                                                <div className="mt-2 p-2 bg-white border border-gray-200 rounded">
                                                                    <p className="text-xs font-semibold text-purple-600">Prompt nhân vật:</p>
                                                                    <p className="text-xs text-gray-500 italic">{dialogue.characterPrompt}</p>
                                                                </div>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <span className="italic text-gray-500"> Không có lời thoại.</span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default TabCreateScript;
