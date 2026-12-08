import { z } from "zod";

export const MediaSchema = z.object({
  type: z.enum(["video", "image"]),
  src: z.string().min(1),
  trimStartSec: z.number().min(0).optional().default(0),
  muted: z.boolean().optional().default(true),
  volume: z.number().min(0).max(2).optional().default(1),
  kenBurns: z
    .enum(["zoom-in", "zoom-out", "pan-left", "pan-right", "none"])
    .optional()
    .default("zoom-in"),
  overlayOpacity: z.number().min(0).max(0.9).optional().default(0.45),
});

export const SceneSchema = z.object({
  id: z.string().optional(),
  durationSec: z.number().min(0.8).max(60).default(3.5),
  badge: z.string().optional(),
  headline: z.string().optional(),
  body: z.string().optional(),
  caption: z.string().optional(),
  layout: z
    .enum(["center", "top-headline", "bottom-caption"])
    .optional()
    .default("center"),
  media: MediaSchema.optional(),
  backgroundGradient: z.tuple([z.string(), z.string()]).optional(),
});

export const ThemeSchema = z.object({
  preset: z
    .enum(["midnight", "sunset", "emerald", "royal", "minimal"])
    .optional()
    .default("midnight"),
  accentColor: z.string().optional(),
  textColor: z.string().optional().default("#FFFFFF"),
  fontFamily: z
    .string()
    .optional()
    .default("'Noto Sans Bengali', 'Segoe UI', 'Inter', system-ui, sans-serif"),
  showProgressBar: z.boolean().optional().default(true),
  brandHandle: z.string().optional(),
});

export const AudioSchema = z.object({
  voiceoverSrc: z.string().optional(),
  voiceoverVolume: z.number().min(0).max(2).optional().default(1),
  musicSrc: z.string().optional(),
  musicVolume: z.number().min(0).max(1).optional().default(0.22),
});

export const TransitionSchema = z.object({
  type: z.enum(["fade", "slide", "none"]).optional().default("fade"),
  durationSec: z.number().min(0).max(1.5).optional().default(0.35),
});

export const CtaSchema = z.object({
  text: z.string().min(1),
  subtext: z.string().optional(),
});

export const ShortsJobSchema = z.object({
  title: z.string().optional().default("AI Shorts Automation"),
  fps: z.number().int().min(24).max(60).optional().default(30),
  width: z.number().int().min(360).max(2160).optional().default(1080),
  height: z.number().int().min(640).max(3840).optional().default(1920),
  theme: ThemeSchema.optional().default({
    preset: "midnight",
    textColor: "#FFFFFF",
    fontFamily:
      "'Noto Sans Bengali', 'Segoe UI', 'Inter', system-ui, sans-serif",
    showProgressBar: true,
  }),
  audio: AudioSchema.optional(),
  transition: TransitionSchema.optional().default({
    type: "fade",
    durationSec: 0.35,
  }),
  cta: CtaSchema.optional(),
  scenes: z.array(SceneSchema).min(1),
});

export type ShortsJob = z.infer<typeof ShortsJobSchema>;
export type ShortsSceneItem = z.infer<typeof SceneSchema>;
export type ShortsTheme = z.infer<typeof ThemeSchema>;

export const THEME_PRESETS: Record<
  NonNullable<ShortsTheme["preset"]>,
  { bg: [string, string]; accent: string; pillBg: string }
> = {
  midnight: {
    bg: ["#0B1026", "#1E1B4B"],
    accent: "#38BDF8",
    pillBg: "rgba(56, 189, 248, 0.18)",
  },
  sunset: {
    bg: ["#2A0845", "#6441A5"],
    accent: "#FB7185",
    pillBg: "rgba(251, 113, 133, 0.2)",
  },
  emerald: {
    bg: ["#042F2E", "#064E3B"],
    accent: "#34D399",
    pillBg: "rgba(52, 211, 153, 0.2)",
  },
  royal: {
    bg: ["#0F172A", "#1D4ED8"],
    accent: "#FACC15",
    pillBg: "rgba(250, 204, 21, 0.2)",
  },
  minimal: {
    bg: ["#111827", "#1F2937"],
    accent: "#F9FAFB",
    pillBg: "rgba(255, 255, 255, 0.14)",
  },
};

export const defaultShortsProps: ShortsJob = {
  title: "AI Video Automation Demo",
  fps: 30,
  width: 1080,
  height: 1920,
  theme: {
    preset: "midnight",
    accentColor: "#38BDF8",
    textColor: "#FFFFFF",
    fontFamily:
      "'Noto Sans Bengali', 'Segoe UI', 'Inter', system-ui, sans-serif",
    showProgressBar: true,
    brandHandle: "@videoautomation.ai",
  },
  transition: {
    type: "fade",
    durationSec: 0.35,
  },
  cta: {
    text: "ফলো ও সাবস্ক্রাইব করুন",
    subtext: "প্রতিদিন নতুন AI অটোমেশন টিপস পেতে",
  },
  scenes: [
    {
      id: "hook",
      durationSec: 3.2,
      badge: "AI AUTOMATION",
      headline: "এক কমান্ডেই তৈরি হবে\n৯:১৬ শর্টস ভিডিও!",
      body: "কোনো ম্যানুয়াল এডিটিং ছাড়াই অটো-রেন্ডারিং",
      caption: "এক কমান্ডেই তৈরি করুন প্রফেশনাল শর্টস ও রিলস",
      layout: "center",
    },
    {
      id: "step-1",
      durationSec: 3.5,
      badge: "STEP 01",
      headline: "স্ক্রিপ্ট বা ক্লিপ দিন",
      body: "টেক্সট, ইমেজ, ভিডিও ক্লিপ ও ভয়েসওভার — সব সাপোর্ট করে",
      caption: "শুধু JSON ফাইল বা মিডিয়া ফোল্ডার দিয়ে দিন",
      layout: "center",
      backgroundGradient: ["#111827", "#312E81"],
    },
    {
      id: "step-2",
      durationSec: 3.8,
      badge: "STEP 02",
      headline: "অটো এডিট ও ১০৮০p রেন্ডার",
      body: "ডাইনামিক ক্যাপশন, ট্রানজিশন ও প্রোগ্রেস বার অটো যোগ হয়",
      caption: "YouTube Shorts, Reels এবং TikTok এর জন্য রেডি!",
      layout: "center",
      backgroundGradient: ["#0F172A", "#065F46"],
    },
  ],
};
