export type TrackId = 'analog' | 'school' | 'running' | 'calisthenics' | 'sleep' | 'piano';
export type StatKey = 'INT' | 'AGI' | 'STR' | 'SEN';

export interface TrackMeta {
  id: TrackId;
  name: string;
  shortName: string;
  stat: StatKey;
  accent: string;
  baseXp: number;
  studyHours: number;
  optional: boolean;
  icon:
    | 'hardware-chip-outline'
    | 'school-outline'
    | 'walk-outline'
    | 'barbell-outline'
    | 'alarm-outline'
    | 'musical-notes-outline';
}

export interface TierMilestone {
  tier: number;
  levelRange: string;
  title: string;
  target: string;
}

export interface DailyQuestSpec {
  track: TrackId;
  stat: StatKey;
  tier: number;
  tierLabel: string;
  title: string;
  target: string;
  xp: number;
  baseXp: number;
  studyHours: number;
  optional: boolean;
  nextUnlockHint: string | null;
}

export interface BossStageSpec {
  id: number;
  dayLabel: string;
  title: string;
  specTarget: string;
  xp: number;
}

export interface HunterRankInfo {
  rank: string;
  title: string;
  color: string;
}

export const TRACK_ORDER: TrackId[] = ['analog', 'school', 'running', 'calisthenics', 'sleep', 'piano'];

export const TRACK_META: Record<TrackId, TrackMeta> = {
  analog: {
    id: 'analog',
    name: 'Analog IC Design',
    shortName: 'Analog IC',
    stat: 'INT',
    accent: '#38BDF8',
    baseXp: 45,
    studyHours: 3,
    optional: false,
    icon: 'hardware-chip-outline',
  },
  school: {
    id: 'school',
    name: 'Học Trên Trường',
    shortName: 'Học trường',
    stat: 'INT',
    accent: '#60A5FA',
    baseXp: 45,
    studyHours: 2.5,
    optional: false,
    icon: 'school-outline',
  },
  running: {
    id: 'running',
    name: 'Chạy Bộ',
    shortName: 'Chạy bộ',
    stat: 'AGI',
    accent: '#34D399',
    baseXp: 30,
    studyHours: 0,
    optional: false,
    icon: 'walk-outline',
  },
  calisthenics: {
    id: 'calisthenics',
    name: 'Calisthenics',
    shortName: 'Calis',
    stat: 'STR',
    accent: '#F59E0B',
    baseXp: 30,
    studyHours: 0,
    optional: false,
    icon: 'barbell-outline',
  },
  sleep: {
    id: 'sleep',
    name: 'Giấc Ngủ & Báo Thức',
    shortName: 'Ngủ / Dậy',
    stat: 'SEN',
    accent: '#818CF8',
    baseXp: 25,
    studyHours: 0,
    optional: false,
    icon: 'alarm-outline',
  },
  piano: {
    id: 'piano',
    name: 'Piano / Organ',
    shortName: 'Piano (Tùy chọn)',
    stat: 'SEN',
    accent: '#C084FC',
    baseXp: 25,
    studyHours: 0,
    optional: true,
    icon: 'musical-notes-outline',
  },
};

export const TIER_LABELS: string[] = [
  'Bậc 1 • Rất dễ',
  'Bậc 2 • Dễ',
  'Bậc 3 • Cơ bản',
  'Bậc 4 • Trung bình',
  'Bậc 5 • Khá',
  'Bậc 6 • Nâng cao',
  'Bậc 7 • Khó',
  'Bậc 8 • Rất khó',
  'Bậc 9 • Cực khó',
  'Bậc 10 • Shadow Monarch',
];

export function calculateTierXp(baseXp: number, tier: number): number {
  const clamped = Math.max(0, Math.min(9, Math.floor(tier)));
  return Math.round(baseXp * (1 + clamped * 0.18));
}

export const BOSS_DEADLINE = '2026-12-17';

export const BOSS_STAGES: BossStageSpec[] = [
  {
    id: 0,
    dayLabel: 'NGÀY 1 • 08/12',
    title: 'Dựng Schematic lõi OTA 2 tầng',
    specTarget: 'GPDK045 (nmos1v/pmos1v), VDD=1.1V, L=360nm, Iref=10µA',
    xp: 150,
  },
  {
    id: 1,
    dayLabel: 'NGÀY 2 • 09/12',
    title: 'DC Operating Point & Công suất',
    specTarget: 'M1–M7 bão hòa tại Vicm=0.75V, Pdiss ≤ 250 µW',
    xp: 150,
  },
  {
    id: 2,
    dayLabel: 'NGÀY 3 • 10/12',
    title: 'AC Vòng Hở — Gain & GBW',
    specTarget: 'Gain DC (A0) ≥ 60 dB, GBW ≥ 20 MHz với CL = 2 pF',
    xp: 150,
  },
  {
    id: 3,
    dayLabel: 'NGÀY 4 • 11/12',
    title: 'Bù Miller Cc & Nulling Rz',
    specTarget: 'Dự trữ pha PM ≥ 60° (mục tiêu > 70°), triệt RHP zero z1',
    xp: 150,
  },
  {
    id: 4,
    dayLabel: 'NGÀY 5 • 12/12',
    title: 'Transient — Slew Rate & Settling',
    specTarget: 'Slew Rate ≥ 10 V/µs, không quá điều chỉnh/dao động',
    xp: 150,
  },
  {
    id: 5,
    dayLabel: 'NGÀY 6 • 13/12',
    title: 'CMRR, PSRR & Nhiễu ngõ vào',
    specTarget: 'CMRR ≥ 70 dB, Input-referred thermal noise ≤ 40 nV/√Hz',
    xp: 150,
  },
  {
    id: 6,
    dayLabel: 'NGÀY 7 • 14/12',
    title: 'ICMR, Offset & Output Swing',
    specTarget: 'Xác minh ICMR quanh 0.75V, Offset hệ thống ≈ 0 V',
    xp: 150,
  },
  {
    id: 7,
    dayLabel: 'NGÀY 8 • 15/12',
    title: 'Kiểm tra góc PVT (tt/ff/ss/fs/sf)',
    specTarget: 'Đảm bảo tất cả spec còn margin qua các góc công nghệ & nhiệt độ',
    xp: 150,
  },
  {
    id: 8,
    dayLabel: 'NGÀY 9 • 16–17/12',
    title: 'Chốt Waveform & Báo cáo OTA 2 tầng',
    specTarget: 'Xuất đủ đồ thị, bảng so sánh Spec vs Sim, hoàn tất KPI trước 17/12',
    xp: 150,
  },
];

const TIER_RANGES = [
  'Lv. 1–10',
  'Lv. 11–20',
  'Lv. 21–30',
  'Lv. 31–40',
  'Lv. 41–50',
  'Lv. 51–60',
  'Lv. 61–70',
  'Lv. 71–80',
  'Lv. 81–90',
  'Lv. 91–100',
];

const TRACK_TIERS: Record<TrackId, Array<{ title: string; target: string }>> = {
  analog: [
    {
      title: 'OTA 2 tầng GPDK045 (2.5–3h)',
      target: 'Tập trung 2.5–3 giờ làm chặng Boss OTA 2 tầng (schematic/DC/AC), không lướt điện thoại',
    },
    {
      title: 'Hoàn thiện OTA & phân tích cực (3h)',
      target: '3 giờ chạy Tran/Noise/PVT & nắm vững giải tích p1, p2, z1',
    },
    {
      title: 'Telescopic & Folded Cascode (3h)',
      target: '3 giờ tính tay gm/ID & mô phỏng tầng cascode',
    },
    {
      title: 'CMFB & Fully-Diff OTA (3h)',
      target: '3 giờ thiết kế vòng CMFB đạt PM ≥ 60°',
    },
    {
      title: 'Bandgap Reference (3h)',
      target: '3 giờ cân chỉnh PTAT + CTAT, quét nhiệt độ TC < 20 ppm/°C',
    },
    {
      title: 'LDO Regulator (3h)',
      target: '3 giờ tối ưu loop gain, PSRR & load transient',
    },
    {
      title: 'StrongARM Comparator (3h)',
      target: '3 giờ tối ưu delay, kickback & noise',
    },
    {
      title: 'SAR ADC & CDAC (3.5h)',
      target: '3.5 giờ mô phỏng CDAC, INL/DNL & FFT ENOB',
    },
    {
      title: 'PLL & Oscillator (3.5h)',
      target: '3.5 giờ phân tích phase noise & loop filter',
    },
    {
      title: 'Post-Layout PEX & Signoff (3.5h)',
      target: '3.5 giờ chạy Monte Carlo, PVT & signoff chuẩn tapeout',
    },
  ],
  school: [
    {
      title: 'Học bài trên trường (2.5–3h)',
      target: '2.5–3 giờ nghe giảng / làm bài tập / ôn môn trên trường (cộng Analog = 5–6h học/ngày)',
    },
    {
      title: 'Tổng hợp kiến thức & bài tập (2.5–3h)',
      target: '2.5–3 giờ giải bài tập chương mới & ghi chú công thức trọng tâm',
    },
    {
      title: 'Deep Work môn chuyên ngành (3h)',
      target: '3 giờ tự học sâu môn chuyên ngành + chuẩn bị slide/lab',
    },
    {
      title: 'Giải đề & Lab thực hành (3h)',
      target: '3 giờ hoàn thiện bài Lab / bài tập lớn đúng hạn',
    },
    {
      title: 'Ôn thi & hệ thống hóa (3h)',
      target: '3 giờ làm đề cũ & tổng kết lỗi sai thường gặp',
    },
    {
      title: 'Đọc giáo trình gốc tiếng Anh (3h)',
      target: '3 giờ đọc Razavi/Sansen hoặc tài liệu môn học gốc',
    },
    {
      title: 'Đồ án môn học chuyên sâu (3h)',
      target: '3 giờ thiết kế, kiểm chứng & viết báo cáo đồ án',
    },
    {
      title: 'Nghiên cứu Paper IEEE (3h)',
      target: '3 giờ đọc & tóm tắt 1 bài báo JSSC/TCAS liên quan',
    },
    {
      title: 'Chuẩn bị khóa luận / thực tập (3.5h)',
      target: '3.5 giờ hoàn thiện kỹ thuật & câu hỏi phỏng vấn chuyên ngành',
    },
    {
      title: 'Đỉnh cao học thuật (3.5h)',
      target: '3.5 giờ nghiên cứu độc lập & bảo vệ dự án xuất sắc',
    },
  ],
  running: [
    {
      title: 'Nền sức bền 500m',
      target: 'Chạy liên tục 500m + đi bộ 2 phút, lặp 2 hiệp (tổng ~1 km)',
    },
    {
      title: 'Mốc 1 km liên tục',
      target: 'Chạy nhẹ liên tục 1 km không dừng (pace thoải mái)',
    },
    {
      title: 'Nhịp thở 2 km',
      target: 'Chạy liên tục 2 km, giữ nhịp thở đều',
    },
    {
      title: 'Cột mốc 3 km',
      target: 'Chạy liên tục 3 km + giãn cơ 5 phút',
    },
    {
      title: '5K Runner',
      target: 'Chạy liên tục 5 km không dừng',
    },
    {
      title: 'Nâng tốc 5K / 7 km',
      target: 'Chạy 6–7 km đều chân hoặc 5 km dưới 6:00/km',
    },
    {
      title: '10K Runner',
      target: 'Chạy liên tục 10 km, cadence ≥ 170 spm',
    },
    {
      title: 'Long Run 12–14 km',
      target: 'Chạy 12 km đều nhịp hoặc tempo 8 km',
    },
    {
      title: 'Tiền Bán Marathon 16 km',
      target: 'Chạy dài 15–17 km Zone 2 + điện giải',
    },
    {
      title: 'Half Marathon 21.1 km',
      target: 'Chinh phục 21.1 km hoặc 5K sub-21',
    },
  ],
  calisthenics: [
    {
      title: 'Nền tảng (6 xà / 20 đất)',
      target: '3×4 kéo xà + 3×12 hít đất + 30s plank',
    },
    {
      title: 'Tăng volume cơ bản',
      target: '4×5 kéo xà + 4×15 hít đất + 45s hollow hold',
    },
    {
      title: 'Vượt mốc 8 xà & 30 đất',
      target: '4×6 kéo xà + 3×20 hít đất + 3×8 dips',
    },
    {
      title: 'Dips & L-sit nền tảng',
      target: '4×7 kéo xà + 3×10 dips + 3×12s tuck L-sit',
    },
    {
      title: 'Sức mạnh trung cấp',
      target: '4×8 kéo xà + 3×10 archer push-up + 15s L-sit',
    },
    {
      title: 'Explosive Pull & Wall HS',
      target: '4×6 explosive pull-up + 3×30s wall handstand + 12 dips',
    },
    {
      title: 'Tiền Muscle-Up & Pistol',
      target: '5×5 high pull-up + 3×8 pike push-up + 3×6 pistol squat',
    },
    {
      title: 'Muscle-Up & Handstand',
      target: '3×2–3 muscle-up + 3×15s freestanding handstand',
    },
    {
      title: 'Front Lever & Wall HSPU',
      target: '3×4 muscle-up + 3×8s adv tuck front lever + 5 wall HSPU',
    },
    {
      title: 'Shadow Monarch Physique',
      target: '5 clean muscle-up + 5 HSPU + 10s straddle front lever',
    },
  ],
  sleep: [
    {
      title: 'Ngủ trước 22:00 • Dậy 06:00',
      target: 'Tắt màn hình trước 22:00, dậy đúng báo thức 06:00 không bấm snooze',
    },
    {
      title: 'Kỷ luật giấc ngủ 7.5–8h',
      target: 'Lên giường trước 22:00, dậy 06:00 & uống ngay 1 cốc nước lọc',
    },
    {
      title: 'Dậy sớm + 5 phút vận động',
      target: 'Ngủ trước 22:00, dậy 06:00 + giãn cơ 5 phút mở đầu ngày',
    },
    {
      title: 'Không điện thoại 30p cuối ngày',
      target: 'Đặt báo thức 06:00, cất điện thoại xa giường lúc 21:30',
    },
    {
      title: 'Chu kỳ ngủ sâu ổn định',
      target: 'Duy trì khung 22:00–06:00 ổn định, dậy tỉnh táo không cà phê sáng sớm',
    },
    {
      title: 'Dậy 05:45 + lập kế hoạch ngày',
      target: 'Ngủ trước 22:00, dậy 05:45 & chốt 3 việc quan trọng nhất trong ngày',
    },
    {
      title: 'Buổi sáng Deep Work sớm',
      target: 'Ngủ 22:00, dậy 05:45 & hoàn thành 45p đầu tiên trước 07:00',
    },
    {
      title: 'Kỷ luật thép 22:00 – 05:30',
      target: 'Giữ đúng giờ ngủ/dậy cả cuối tuần, không lệch quá 30 phút',
    },
    {
      title: 'Phục hồi thể chất tối ưu',
      target: 'Ngủ đủ sâu 22:00–05:30, sáng khởi động & vào guồng ngay lập tức',
    },
    {
      title: 'Bậc thầy đồng hồ sinh học',
      target: 'Tự tỉnh trước báo thức 05:30–06:00 với năng lượng 100%',
    },
  ],
  piano: [
    {
      title: 'Setup Organ & Đô giữa (Tùy chọn)',
      target: '15p lắp/bật đàn organ, tìm nốt Đô giữa & tập 5 ngón tay phải (có thể bỏ qua để tập trung học)',
    },
    {
      title: 'Gam Đô trưởng & 1 tay',
      target: '15p chạy gam C major + 1 giai điệu đơn giản',
    },
    {
      title: '4 hợp âm C–G–Am–F',
      target: '20p tập 4 hợp âm tay trái cùng metronome 60 BPM',
    },
    {
      title: 'Ghép 2 tay chậm',
      target: '20p ghép giai điệu tay phải + hợp âm rải tay trái ở 60 BPM',
    },
    {
      title: 'Chơi trọn 1 bài dễ',
      target: '25p luyện đọc nốt cơ bản & chơi trọn 1 bài Pop/Ballad dễ',
    },
    {
      title: 'Đảo hợp âm & đệm hát',
      target: '25p luyện inversions & đệm mượt 1 bài yêu thích',
    },
    {
      title: 'Kỹ thuật ngón & Scale',
      target: '30p chạy gam G/F/D major 2 tay + kiểm soát lực nhấn',
    },
    {
      title: 'Tác phẩm trung cấp / OST',
      target: '30p tập River Flows in You / Fur Elise / Anime OST',
    },
    {
      title: 'Cảm âm & đệm nâng cao',
      target: '35p nghe hợp âm theo giai điệu & thêm câu lót',
    },
    {
      title: 'Nghệ sĩ thực thụ',
      target: '40p biểu diễn trọn vẹn tác phẩm phức tạp mượt mà',
    },
  ],
};

export function xpForNextLevel(level: number): number {
  const clamped = Math.max(1, Math.min(100, Math.floor(level)));
  return Math.round(100 + (clamped - 1) * 25 + Math.pow(clamped - 1, 1.35) * 4);
}

export function getHunterRank(level: number): HunterRankInfo {
  if (level >= 100) return { rank: 'SHADOW MONARCH', title: 'Quân Vương Bóng Tối', color: '#A855F7' };
  if (level >= 85) return { rank: 'NATIONAL', title: 'Thợ Săn Cấp Quốc Gia', color: '#F59E0B' };
  if (level >= 70) return { rank: 'S', title: 'Thợ Săn Hạng S', color: '#EF4444' };
  if (level >= 55) return { rank: 'A', title: 'Thợ Săn Hạng A', color: '#F97316' };
  if (level >= 40) return { rank: 'B', title: 'Thợ Săn Hạng B', color: '#38BDF8' };
  if (level >= 25) return { rank: 'C', title: 'Thợ Săn Hạng C', color: '#34D399' };
  if (level >= 10) return { rank: 'D', title: 'Thợ Săn Hạng D', color: '#60A5FA' };
  return { rank: 'E', title: 'Thợ Săn Hạng E', color: '#94A3B8' };
}

export function getTierForLevel(level: number): number {
  return Math.max(0, Math.min(9, Math.floor((Math.max(1, Math.min(100, level)) - 1) / 10)));
}

export function getDailyQuestsForLevel(level: number): DailyQuestSpec[] {
  const tier = getTierForLevel(level);
  const nextLv = (tier + 1) * 10 + 1;
  return TRACK_ORDER.map((track) => {
    const meta = TRACK_META[track];
    const spec = TRACK_TIERS[track][tier];
    const nextSpec = tier < 9 ? TRACK_TIERS[track][tier + 1] : null;
    return {
      track,
      stat: meta.stat,
      tier,
      tierLabel: TIER_LABELS[tier],
      title: spec.title,
      target: spec.target,
      baseXp: meta.baseXp,
      xp: calculateTierXp(meta.baseXp, tier),
      studyHours: meta.studyHours,
      optional: meta.optional,
      nextUnlockHint: nextSpec ? `Lv.${nextLv}: ${nextSpec.title}` : null,
    };
  });
}

export function getRoadmapByTrack(track: TrackId): TierMilestone[] {
  return TRACK_TIERS[track].map((item, tier) => ({
    tier,
    levelRange: TIER_RANGES[tier],
    title: item.title,
    target: item.target,
  }));
}
