
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
// FIX: Import necessary types from 'types.ts' to resolve 'Cannot find name' errors.
// FIX: Import ChannelAnalysisResponse type.
import { type ChannelDetails, type VideoIdea, type ChannelType, type VideoMetaData, type ThumbnailStyle, type ThumbnailAspectRatio, type ScriptAnalysisScene, type VideoDuration, type CharacterProfile, LanguageOption, type ChannelAnalysisResponse, type VideoAnalysisResult } from '../types';

const getGenAI = () => {
  // The API key is injected by the environment (e.g., AI Studio).
  return new GoogleGenAI({ apiKey: process.env.API_KEY! });
}

export const generateChannelNames = async (topic: string, channelType: 'vietnamese' | 'foreign'): Promise<(string | { name: string; translation: string })[]> => {
    const ai = getGenAI();

    if (channelType === 'vietnamese') {
        const prompt = `Based on the YouTube channel topic "${topic}", suggest 12 creative and catchy Vietnamese channel names. Format the output as a JSON object with a single key "names" containing an array of 12 strings.`;
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: { names: { type: Type.ARRAY, items: { type: Type.STRING } } },
                    required: ["names"],
                },
            }
        });
        const jsonResponse = JSON.parse(response.text || '{}') as { names?: string[] };
        return jsonResponse.names || [];
    } else { // foreign
        const prompt = `Based on the YouTube channel topic "${topic}", suggest 12 creative and catchy English channel names. For each name, provide a Vietnamese translation for reference. Format the output as a JSON object with a single key "names" containing an array of objects, where each object has a "name" key (the English name) and a "translation" key (the Vietnamese translation).`;
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        names: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    name: { type: Type.STRING },
                                    translation: { type: Type.STRING },
                                },
                                required: ["name", "translation"],
                            },
                        },
                    },
                    required: ["names"],
                },
            }
        });
        const jsonResponse = JSON.parse(response.text || '{}') as { names?: { name: string; translation: string }[] };
        return jsonResponse.names || [];
    }
};


export const generateChannelDetails = async (
    name: string, 
    topic: string, 
    channelType: ChannelType
): Promise<Omit<ChannelDetails, 'id' | 'name' | 'topic' | 'avatarUrl' | 'bannerUrl'>> => {
    const ai = getGenAI();
    const language = channelType === 'vietnamese' ? 'Vietnamese' : 'English';

    const prompt = `Act as a YouTube channel growth expert. Create the essential text assets for a new YouTube channel in ${language}.

Channel Name: "${name}"
Channel Topic: "${topic}"

Generate the following, ensuring the highest quality for discoverability and audience engagement:

1.  **Channel Description:** Act as a world-class YouTube strategist and creative copywriter. Your task is to write a highly compelling, detailed, and visually appealing channel description (around 150-200 words). 
    *   **VISUAL STYLE:** This is critical. The text must look amazing and not be a boring wall of text. Use **emojis** (e.g., 📺, 🔥, ✨, 🚀, 👇, ✅) generously at the start of paragraphs and key points to grab attention.
    *   **FORMATTING:** Use **double line breaks (\\n\\n)** between every distinct section and paragraph to create whitespace and make it easy to read.
    *   **Structure:**
        *   **Hook:** Start with a high-energy greeting and a hook line with an emoji.
        *   **Value Proposition:** Clear explanation of what the channel offers, using bullet points with emojis if possible.
        *   **Why Subscribe:** Emotional connection.
        *   **Call to Action:** A strong invitation to subscribe with arrows or bells.
        *   **Core Hashtags:** Conclude with 3-4 essential hashtags.

2.  **Hashtags:** Provide an array of 15 high-traffic and niche-specific hashtags for the dedicated hashtag section. Include a strategic mix of broad category hashtags (e.g., "#TechReviews") and more specific, long-tail hashtags (e.g., "#BestBudgetSmartphones2024") to maximize reach. Each hashtag must start with '#'.

3.  **Keyword Tags:** Provide an array of 20 SEO-optimized keyword tags for YouTube's algorithm. These should be a blend of short, primary keywords (e.g., "unboxing", "gadgets") and longer, descriptive phrases (e.g., "latest tech reviews", "how to choose a laptop") that potential viewers are likely to search for. Do not include the '#' symbol.

Return the output in a single, valid JSON object with three keys: "description", "hashtags", and "keywords".`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            description: { type: Type.STRING },
            hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
            keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ["description", "hashtags", "keywords"],
        },
      }
    });

    // FIX: Handle potentially undefined response.text to prevent runtime errors.
    const details = JSON.parse(response.text || '{}');
    return details;
};

export const generateImage = async (prompt: string, aspectRatio: "1:1" | "16:9"): Promise<string> => {
    const ai = getGenAI();
    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: prompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: aspectRatio,
        },
    });

    const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
    return `data:image/jpeg;base64,${base64ImageBytes}`;
}

export const suggestVideoIdeas = async (channelDesc: string, videoLength: 'short' | 'long', language: 'vietnamese' | 'english'): Promise<VideoIdea[]> => {
    const ai = getGenAI();
    const lengthPrompt = videoLength === 'short' ? 'video dạng ngắn (như YouTube Shorts, TikTok)' : 'video dạng dài (trên 5 phút)';

    let prompt: string;
    let responseSchema: any;

    if (language === 'vietnamese') {
        prompt = `Dựa trên mô tả kênh YouTube này: "${channelDesc}", hãy đề xuất chính xác 21 ý tưởng video sáng tạo bằng tiếng Việt, phù hợp cho ${lengthPrompt}.
        Định dạng đầu ra là một đối tượng JSON chứa một khóa duy nhất "ideas" là một mảng chuỗi (string array).`;
        responseSchema = {
            type: Type.OBJECT,
            properties: {
                ideas: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                }
            },
            required: ["ideas"]
        };
    } else { // 'english'
        prompt = `Based on this YouTube channel description: "${channelDesc}", suggest exactly 21 creative video ideas suitable for ${videoLength === 'short' ? 'short-form videos (like YouTube Shorts, TikTok)' : 'long-form videos (over 5 minutes)'}.
        The ideas should be in English. For each idea, also provide a Vietnamese translation for reference.
        Format the output as a JSON object with a single key "ideas" containing an array of objects. Each object must have an "idea" key (the English idea) and a "translation" key (the Vietnamese translation).`;
         responseSchema = {
            type: Type.OBJECT,
            properties: {
                ideas: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            idea: { type: Type.STRING },
                            translation: { type: Type.STRING }
                        },
                        required: ["idea", "translation"]
                    }
                }
            },
            required: ["ideas"]
        };
    }

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: responseSchema
        }
    });

    const jsonResponse = JSON.parse(response.text || '{}');

    if (language === 'vietnamese') {
        const ideasArray = jsonResponse.ideas || [];
        return ideasArray.map((idea: string) => ({ idea }));
    } else {
        return jsonResponse.ideas || [];
    }
};


export const generateVideoDetails = async (
    idea: string,
    channelDesc: string,
    language: 'vietnamese' | 'english'
): Promise<VideoMetaData> => {
    const ai = getGenAI();
    
    let langInstructions = "";
    let schemaProps: any = {
        title: { type: Type.STRING },
        description: { type: Type.STRING },
        hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
        keywords: { type: Type.ARRAY, items: { type: Type.STRING } }
    };
    let requiredProps = ["title", "description", "hashtags", "keywords"];

    if (language === 'vietnamese') {
        langInstructions = `
        **Language:** Vietnamese. 
        ALL output fields (title, description) must be in Vietnamese.
        `;
    } else {
        langInstructions = `
        **Language:** English.
        1. **title:** Must be in English only.
        2. **titleTranslation:** Provide the Vietnamese translation of the title.
        3. **description:** Must be in English only. Do not include the translation here.
        4. **descriptionTranslation:** Provide the Vietnamese translation of the description separately here.
        5. **hashtags:** Mix of English and Vietnamese hashtags.
        6. **keywords:** Mix of English and Vietnamese keywords.
        `;
        schemaProps = {
            ...schemaProps,
            titleTranslation: { type: Type.STRING },
            descriptionTranslation: { type: Type.STRING }
        };
        requiredProps = [...requiredProps, "titleTranslation", "descriptionTranslation"];
    }

    const prompt = `Act as a world-class YouTube SEO and content strategy expert. Based on the provided channel description and a specific video idea, generate a complete, SEO-optimized metadata package for a YouTube video.

    ${langInstructions}

    **Channel Description:**
    "${channelDesc}"

    **Video Idea:**
    "${idea}"

    **Task:**
    Generate the following items, ensuring they are perfectly optimized for YouTube's search and recommendation algorithms:

    1.  **title:** A highly clickable, SEO-friendly title (around 60-70 characters). It should be compelling and include relevant keywords.
    2.  **description:** A detailed, engaging video description (around 200-300 words).
        *   **CRITICAL FORMATTING:** 
            *   Use **double line breaks (\\n\\n)** between every section and paragraph to create spacious, easy-to-read text.
            *   Start every section header and bullet point with a relevant **emoji/icon** (e.g., 🔥, 🎬, ✅, 🔔, 📌) to attract attention.
        *   **Structure:**
            *   **Hook:** Start with 1-2 captivating sentences to grab attention immediately. 🎣
            *   (Line Break)
            *   **Content Summary:** Briefly explain what the video is about and the value it provides. Use bullet points with emojis. 📝
            *   (Line Break)
            *   **Call-to-Action (CTA):** Friendly encouragement to Like, Subscribe, and turn on notifications. 🔔
            *   (Line Break)
            *   **Social Links:** Placeholders for social media links. 🌐
            *   (Line Break)
            *   **Hashtags:** End with 3-5 relevant hashtags. #️⃣
    3.  **hashtags:** An array of 15 relevant hashtags for the dedicated hashtag section. Include a mix of broad and specific hashtags. Each string must start with '#'.
    4.  **keywords:** An array of 20-30 SEO keyword tags for YouTube's tag section. Include a mix of single keywords and long-tail phrases that viewers might search for. Do not include the '#' symbol.

    Return the output as a single, valid JSON object.`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: schemaProps,
                required: requiredProps
            }
        }
    });

    return JSON.parse(response.text || '{}') as VideoMetaData;
};

export const generateThumbnailPrompt = async (
    title: string,
    description: string,
    style: ThumbnailStyle,
    aspectRatio: ThumbnailAspectRatio
): Promise<string> => {
    const ai = getGenAI();

    const styleDescription = {
        'Modern Realistic': 'Modern realistic style, photorealistic, 8k resolution, shot on high-end cinema camera, contemporary clothing and urban or studio environment, natural but professional lighting, sharp focus on subject, high definition commercial photography aesthetic.',
        'Prehistoric Realistic': 'Prehistoric realistic style, National Geographic style photography, raw and gritty textures, stone age aesthetic, primitive clothing (furs, animal skins), wild untamed nature background, earthy tones, dramatic natural lighting, highly detailed.',
        'Cinematic Realistic': 'Cinematic realistic style, movie scene aesthetic, dramatic lighting (rembrandt, chiaroscuro), anamorphic lens look, shallow depth of field (bokeh), color graded (teal and orange), intense emotion, epic composition, film grain.',
        'Minimalist': 'clean, simple, flat design, limited color palette, bold typography, negative space',
        'Cartoon': 'animated cartoon style, vibrant colors, bold outlines, fun and expressive characters',
        'Vibrant': 'highly saturated colors, dynamic composition, energetic, eye-catching, abstract elements',
        'Dramatic': 'high contrast, moody lighting, intense emotion, cinematic, epic feel', // Legacy fallback if needed
        'Gods': 'mythological, epic, divine lighting, ethereal, powerful poses, ancient greek/roman/egyptian style',
        '2D Painting': 'digital painting, 2D art, illustrative, concept art, rich colors, clear lines, no 3D rendering'
    };

    const prompt = `Act as a professional graphic designer specializing in YouTube thumbnails. Your task is to create a detailed, descriptive text prompt for an AI image generator (like Imagen or Midjourney) to create a viral-worthy YouTube thumbnail.

    **Video Title:** "${title}"

    **Video Description Snippet:** "${description.substring(0, 200)}..."

    **Required Style:** ${style}
    **Style Definition:** "${styleDescription[style] || style}"

    **Aspect Ratio:** ${aspectRatio} (Important for composition)

    **Instructions:**
    1.  Analyze the title and description to understand the core subject and emotion of the video.
    2.  Create a single paragraph prompt in English.
    3.  **CRITICAL:** Your prompt MUST STRICTLY embody the "Style Definition" provided above. Use specific art direction keywords from the definition.
    4.  Describe the main subject, the setting, the action, the overall mood, and the visual style, keeping the ${aspectRatio} composition in mind.
    5.  Do NOT include any text, letters, or words in the prompt.
    6.  Focus on creating a visually compelling and clickable image that stands out.

    **Example Prompt Structure:**
    "A [subject] in a [setting], [performing an action]. The mood is [mood]. The style is [style details], focusing on [key visual elements]. cinematic, ${aspectRatio} aspect ratio."

    Generate only the prompt text itself.`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
    });

    return response.text || 'Could not generate a prompt.';
};

export const analyzeVideo = async (videoUrl: string): Promise<VideoAnalysisResult> => {
    const ai = getGenAI();
    const prompt = `Act as a forensic digital analyst. You will be given a URL to a YouTube video. Use your Google Search capabilities to find publicly available information about this video.

YouTube Video URL: ${videoUrl}

**CRITICAL INSTRUCTIONS FOR EXTRACTION:**
1.  **Title & Description:** You must EXTRACT the **EXACT, FULL** text. 
    - Do **NOT** summarize, paraphrase, or edit the text. 
    - Do **NOT** remove emojis, icons, special characters, or links. 
    - Do **NOT** reorder any part of the text. 
    - **Preserve all original line breaks and spacing exactly as they appear on YouTube.**
2.  **Hashtags:** Extract all hashtags exactly as they appear in the video description or hashtag section.

**Task:**
Return the information as a single, valid JSON object.
- If a specific piece of information cannot be found, use \`null\` (or empty array for lists).
- The content summary should be a new original summary in Vietnamese, but the Title and Description must be COPIED VERBATIM.

**JSON Structure to follow:**
{
  "title": "The VERBATIM video title, including all original emojis and icons.",
  "description": "The VERBATIM, FULL video description. Keep every single character, emoji, link, and line break exactly as is.",
  "uploadDate": "The date the video was published (e.g., 'dd/mm/yyyy').",
  "viewCount": "The current view count of the video (e.g., '1,234,567 views').",
  "contentSummary": "A concise summary (2-3 sentences) in Vietnamese of what the video is about.",
  "hashtags": "An array of all hashtags found. (e.g., ['#hashtag1', '#hashtag2'])",
  "tags": "An array of the video's hidden keyword tags, if available. (e.g., ['tag1', 'tag2'])"
}`;
    
    const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: prompt,
        config: {
            tools: [{ googleSearch: {} }],
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    title: { type: Type.STRING },
                    description: { type: Type.STRING },
                    uploadDate: { type: Type.STRING },
                    viewCount: { type: Type.STRING },
                    contentSummary: { type: Type.STRING },
                    hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
                    tags: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ["title", "description", "uploadDate", "viewCount", "contentSummary", "hashtags", "tags"],
            },
        },
    });

    let jsonString = response.text || '{}';
     if (jsonString.startsWith('```json')) {
        jsonString = jsonString.substring(7, jsonString.length - 3).trim();
    }
    
    return JSON.parse(jsonString);
};

// FIX: Add analyzeYoutubeChannel function to fetch and structure channel data using Google Search grounding.
export const analyzeYoutubeChannel = async (channelUrl: string): Promise<ChannelAnalysisResponse> => {
    const ai = getGenAI();
    const prompt = `Act as a world-class YouTube channel analyst. You will be given a URL to a YouTube channel. Use your Google Search capabilities to find publicly available information about this channel and provide a comprehensive analysis.

YouTube Channel URL: ${channelUrl}

**Task:**
Analyze the channel and return the information as a single, valid JSON object. Your entire response must be ONLY the JSON object, with no surrounding text, markdown, or explanations.
- If a specific piece of information cannot be found or verified, use \`null\` for its value. For arrays, return an empty array \`[]\`.
- All text should be in Vietnamese.

**JSON Structure:**
{
  "overview": {
    "name": "The channel's official name.",
    "creationDate": "The date the channel was created (e.g., 'dd/mm/yyyy').",
    "subscribers": "The current subscriber count as a formatted string (e.g., '1.2M subscribers').",
    "totalViews": "The total view count as a formatted string (e.g., '150,234,567 views').",
    "location": "The country or location of the channel, if available."
  },
  "details": {
    "longVideoCount": "The total number of long-form videos. Return a number.",
    "shortVideoCount": "The total number of YouTube Shorts. Return a number.",
    "longVideoContent": "A summary (2-3 sentences) of the main topics or style of their long-form videos.",
    "shortVideoContent": "A summary (2-3 sentences) of the main topics or style of their YouTube Shorts.",
    "latestUploadDate": "The date of their most recent video upload (e.g., 'dd/mm/yyyy')."
  },
  "seo": {
    "description": "The full 'About' section description of the channel.",
    "keywords": "An array of 10-15 relevant keyword tags for the channel's niche.",
    "hashtags": "An array of 5-10 common hashtags the channel uses in their videos or description."
  }
}`;

    const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: prompt,
        config: {
            tools: [{ googleSearch: {} }],
        },
    });

    let jsonString = response.text || '{}';
    if (jsonString.startsWith('```json')) {
        jsonString = jsonString.substring(7, jsonString.length - 3).trim();
    }

    const analysis = JSON.parse(jsonString);

    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources = groundingChunks
        .map((chunk: any) => ({
            uri: chunk.web?.uri,
            title: chunk.web?.title,
        }))
        .filter((source: any): source is { uri: string; title: string } => source.uri && source.title);

    // FIX: The original Array.from(new Map(...)) approach had type inference issues in some TypeScript environments,
    // causing the result to be typed as `unknown[]`. Using Object.fromEntries is a more robust way to
    // create a unique set of sources by URI and ensures the type is correctly inferred.
    const uniqueSources = Object.values(Object.fromEntries(sources.map(item => [item.uri, item])));

    return { analysis, sources: uniqueSources };
};


export const suggestSimilarContent = async (analysis: string): Promise<string> => {
    const ai = getGenAI();
    const prompt = `Based on the following YouTube channel analysis, suggest 5 concrete video ideas that would perform well on a similar channel.

Analysis:
${analysis}

Provide the suggestions as a markdown list.`;
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });
    // FIX: Handle potentially undefined response.text to match the Promise<string> return type.
    return response.text || '';
};

const durationToSeconds = (duration: VideoDuration): number => {
    switch (duration) {
        case 'Under 1 minute': return 50;
        case '1-3 minutes': return 150;
        case '3-5 minutes': return 240;
        case '5-10 minutes': return 480;
        default: return 150;
    }
}

export const createScript = async (idea: string, language: 'vietnamese' | 'english', duration: VideoDuration): Promise<string> => {
    const ai = getGenAI();
    const langPrompt = language === 'vietnamese' ? 'Vietnamese' : 'English';
    const totalSeconds = durationToSeconds(duration);
    // Average speaking rate is ~150 words per minute.
    const estimatedWords = Math.round((totalSeconds / 60) * 150);

    const prompt = `Act as a professional screenwriter for YouTube videos. Your task is to write a complete, narrative-focused story script as a single block of text based on a video idea.

Video Idea: "${idea}"
Target Language: ${langPrompt}
Target Video Duration: Approximately ${totalSeconds} seconds (aim for around ${estimatedWords} words).

Instructions:
1.  Write a cohesive, engaging story from start to finish. The output should read like a short story or a play script.
2.  Format it as plain text, using paragraphs to structure the content.
3.  Clearly indicate who is speaking followed by a colon. For example: "Host: Xin chào các bạn...". If there's a narrator, use "Narrator:".
4.  Include descriptions of characters' actions and the setting in parentheses. For example: (Host mỉm cười và chỉ vào sản phẩm).
5.  **CRITICAL RULE:** The script must ONLY describe the story and the characters' actions within their world. Do NOT, under any circumstances, include technical filmmaking instructions, camera angles, scene numbers, or descriptions of characters interacting with the camera (e.g., "looks at the camera," "turns to the audience"). The script should be a pure narrative, as if it were a novel.`;
    
    const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: prompt
    });

    return response.text || '';
};

export const analyzeScriptForScenes = async (script: string, characters: CharacterProfile[], language: LanguageOption): Promise<ScriptAnalysisScene[]> => {
    const ai = getGenAI();
    const characterProfilesString = JSON.stringify(characters, null, 2);

    const outputLang = language === 'vietnamese' ? 'Vietnamese' : 'English';
    const langPrompt = language === 'vietnamese' 
        ? 'The output must be in Vietnamese. All descriptive text fields (summary, context, cameraAngle, tone) must be in Vietnamese.'
        : 'The output must be in English. All descriptive text fields (summary, context, cameraAngle, tone) must be in English.';
    const genderPrompt = language === 'vietnamese'
        ? `which MUST include the speaker's gender (e.g., "Giọng nam, vui vẻ", "Giọng nữ, trầm ngâm"). If a narrator ("người dẫn truyện") is present, their voice description (e.g., "Giọng nam dẫn truyện") MUST BE CONSISTENT across all scenes.`
        : `which MUST include the speaker's gender (e.g., "Male voice, cheerful", "Female voice, pensive"). If a narrator is present, their voice description (e.g., "Male narrator voice") MUST BE CONSISTENT across all scenes.`;
    const dialogueLangExample = language === 'vietnamese' ? `"Tiếng Việt", "Tiếng Anh"` : `"Vietnamese", "English"`;


    const prompt = `Act as an expert film director and script analyst. Your task is to analyze the following video script and break it down into chronological scenes, where each scene is designed to be approximately 10 seconds long. ${langPrompt}

Use the following character profiles to ensure consistency:
---
${characterProfilesString}
---

For each scene, provide the following detailed information:
1.  **sceneNumber**: A sequential number for the scene, starting from 1.
2.  **summary**: A brief summary in ${outputLang} of the main actions and events in this scene.
3.  **context**: A detailed description in ${outputLang} of the setting, environment, mood, lighting, and any important background elements.
4.  **cameraAngle**: A detailed description in ${outputLang} of the suggested professional camera angle, including camera movement if any (e.g., "Close-up on the character's face, camera pans slowly to the left", "Wide shot of the room, static camera").
5.  **dialogues**: An array of dialogue objects for this scene. Each dialogue spoken in this scene should be an object with the following keys. The total dialogue duration should be around 10 seconds. If there is no dialogue, return an empty array.
    *   **character**: The name of the character speaking.
    *   **line**: The dialogue line in its original language.
    *   **tone**: A description of the tone of voice in ${outputLang}, ${genderPrompt}.
    *   **language**: The language of the dialogue (e.g., ${dialogueLangExample}).
    *   **characterPrompt**: Find the character in the provided character profiles list. Copy their corresponding "imagePrompt" into this field. If the character (like "Narrator" or a minor, undescribed character) is not in the list, return an empty string for this field.

Return a valid JSON object with a single key "scenes" which is an array of scene objects.

Script to analyze:
---
${script}
---`;
    
    const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    scenes: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                sceneNumber: { type: Type.NUMBER },
                                summary: { type: Type.STRING },
                                context: { type: Type.STRING },
                                cameraAngle: { type: Type.STRING },
                                dialogues: {
                                    type: Type.ARRAY,
                                    items: {
                                        type: Type.OBJECT,
                                        properties: {
                                            character: { type: Type.STRING },
                                            line: { type: Type.STRING },
                                            tone: { type: Type.STRING },
                                            language: { type: Type.STRING },
                                            characterPrompt: { type: Type.STRING }
                                        },
                                        required: ["character", "line", "tone", "language", "characterPrompt"]
                                    }
                                }
                            },
                            required: ["sceneNumber", "summary", "context", "cameraAngle", "dialogues"]
                        }
                    }
                },
                required: ["scenes"]
            }
        }
    });

    const parsedResponse = JSON.parse(response.text || '{"scenes":[]}');
    return parsedResponse.scenes || [];
};

export const analyzeScriptForCharacters = async (script: string, style: string, language: LanguageOption): Promise<CharacterProfile[]> => {
    const ai = getGenAI();
    const descriptionLang = language === 'vietnamese' ? 'Vietnamese' : 'English';

    const prompt = `Act as a character designer and concept artist. Analyze the provided script to identify all the main characters. For each character, create a detailed profile.

Script:
---
${script}
---

Required Art Style: ${style}

For each character identified, provide:
1.  **name**: The character's name.
2.  **description**: A detailed description in ${descriptionLang} of their personality, role in the story, and key traits based on the script.
3.  **imagePrompt**: A rich, highly detailed paragraph in English for an AI image generator to create a visual representation of this character. Describe their physical appearance (age, build, hair, facial features), clothing in detail, signature expression or mood, and any key accessories or props. The description MUST be deeply infused with the artistic nuances of the required style: "${style}". The goal is to create a prompt that ensures visual consistency across multiple generated images.

Return a valid JSON object with a single key "characters" which is an array of character profile objects. If there are no characters, return an empty array.`;

    const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    characters: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                name: { type: Type.STRING },
                                description: { type: Type.STRING },
                                imagePrompt: { type: Type.STRING }
                            },
                            required: ["name", "description", "imagePrompt"]
                        }
                    }
                },
                required: ["characters"]
            }
        }
    });

    const parsedResponse = JSON.parse(response.text || '{"characters":[]}');
    return parsedResponse.characters || [];
};


export const createVeoPrompts = async (scenes: ScriptAnalysisScene[], characters: CharacterProfile[]): Promise<string[]> => {
    const ai = getGenAI();

    const characterDescriptions = characters.map(c => `- ${c.name}: ${c.imagePrompt}`).join('\n');

    const prompt = `Act as a creative video director for an AI video generator like Veo. Your task is to generate a series of detailed video prompts based on a scene-by-scene analysis of a script and pre-defined character profiles.

**Character Profiles (Use these for consistent appearance):**
---
${characterDescriptions.length > 0 ? characterDescriptions : "No specific character profiles provided. Create visually compelling characters as needed."}
---

**Scene-by-Scene Breakdown (in Vietnamese):**
---
${JSON.stringify(scenes, null, 2)}
---

**Instructions:**
1.  For EACH scene in the "Scene-by-Scene Breakdown", create one corresponding video prompt.
2.  Each prompt must be a single, cohesive paragraph in English, optimized for a video AI.
3.  In each prompt, synthesize the 'summary', 'context', 'cameraAngle', and dialogue information from the scene analysis.
4.  Crucially, ensure the description of any character mentioned in a scene strictly adheres to their profile in the "Character Profiles" section to maintain visual consistency.
5.  The number of prompts you generate must be exactly equal to the number of scenes provided.

**Output Format:**
Return a valid JSON object with a single key "prompts", which is an array of strings. Each string is a detailed prompt for one scene.`;

    const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    prompts: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING }
                    }
                },
                required: ["prompts"]
            }
        }
    });

    const parsedResponse = JSON.parse(response.text || '{"prompts":[]}') as { prompts: string[] };
    return parsedResponse.prompts;
};
