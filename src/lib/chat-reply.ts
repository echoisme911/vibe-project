// Lightweight intent detection + canned conversational replies.
// Decides whether a user message is a music/MV generation prompt or just chat.
//
// TODO — BACKEND INTEGRATION: replace with a real LLM router that classifies
// intent (chat vs generate-music vs generate-mv) and streams a reply.

const MUSIC_KEYWORDS = [
  // english
  "music", "song", "track", "beat", "melody", "tune", "instrumental", "loop",
  "lo-fi", "lofi", "hip hop", "hiphop", "rap", "edm", "house", "techno", "trance",
  "ambient", "synthwave", "cinematic", "jazz", "blues", "rock", "pop", "indie",
  "classical", "orchestral", "piano", "guitar", "drums", "bass", "synth", "vocal",
  "bpm", "tempo", "chord", "key of", "major", "minor", "remix",
  "generate", "compose", "produce", "make me", "create a",
  // chinese
  "音乐", "歌曲", "歌", "曲子", "曲", "节奏", "旋律", "伴奏",
  "钢琴", "吉他", "鼓", "贝斯", "合成器", "人声",
  "生成", "创作", "制作", "做一首", "来一首", "来段", "写一首",
  "电子", "古典", "流行", "摇滚", "爵士", "嘻哈", "民谣", "舞曲",
];

export function isMusicPrompt(text: string): boolean {
  const lower = text.toLowerCase();
  return MUSIC_KEYWORDS.some((kw) => lower.includes(kw));
}

const GREETINGS = ["hi", "hello", "hey", "yo", "hola", "你好", "嗨", "哈喽", "在吗", "在么"];
const THANKS = ["thanks", "thank you", "thx", "谢谢", "多谢", "感谢"];
const HOW_ARE_YOU = ["how are you", "how's it going", "你好吗", "最近怎么样", "怎么样"];
const WHAT_CAN_YOU_DO = [
  "what can you do", "who are you", "what are you", "help",
  "你能做什么", "你是谁", "你会什么", "帮助", "怎么用",
];

function matches(text: string, list: string[]) {
  const lower = text.toLowerCase().trim();
  return list.some((kw) => lower === kw || lower.startsWith(kw + " ") || lower.includes(kw));
}

function isChinese(text: string) {
  return /[\u4e00-\u9fa5]/.test(text);
}

export function generateChatReply(text: string): string {
  const zh = isChinese(text);

  if (matches(text, GREETINGS)) {
    return zh
      ? "你好！我是 Vibe Studio，可以帮你生成音乐或 MV。想做点什么样的声音？🎵"
      : "Hey! I'm Vibe Studio. Tell me a vibe, a genre, or a mood and I'll spin up a track for you. 🎵";
  }
  if (matches(text, THANKS)) {
    return zh ? "不客气！随时告诉我下一首想要什么风格。" : "You're welcome! Ready whenever you want the next one.";
  }
  if (matches(text, HOW_ARE_YOU)) {
    return zh
      ? "我状态满满，随时可以开工 ✨ 你想做什么样的音乐？"
      : "Doing great and ready to make some noise ✨ What should we create?";
  }
  if (matches(text, WHAT_CAN_YOU_DO)) {
    return zh
      ? "我可以根据你的描述生成原创音乐或 MV。比如：『生成一段 90 BPM 的 lo-fi hip hop，带雨声』，或者直接上传一段音频/视频做参考。"
      : "I can generate original music or music videos from your description. Try something like \"lo-fi hip hop at 90 BPM with rain\", or attach an audio/video reference.";
  }

  // Fallback — short, encourages a concrete prompt.
  return zh
    ? "我收到啦！如果想生成音乐，可以告诉我风格、节奏、情绪，比如『synthwave、110 BPM、夜晚开车』。"
    : "Got it! When you want a track, give me a style, tempo or mood — e.g. \"synthwave, 110 BPM, night drive\".";
}
