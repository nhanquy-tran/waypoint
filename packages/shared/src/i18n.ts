export const LOCALES = ["en", "vi"] as const;
export type Locale = (typeof LOCALES)[number];

const en = {
  "nav.dashboard": "Dashboard",
  "nav.discover": "Discover",
  "nav.careerMap": "Career map",
  "nav.try": "Try a subject",
  "nav.activities": "Activities",
  "nav.progress": "Progress",
  "nav.linkup": "LinkUp",
  "nav.settings": "Settings",
  "nav.counselor": "Counselor",
  "nav.partner": "Partner",
  "nav.admin": "Admin",
  "nav.signOut": "Sign out",
  "nav.language": "Language",
  "landing.headline": "Discover yourself. Find a direction. Try it for real.",
  "landing.subhead":
    "A short quiz, a career map and five-minute tasters that turn curiosity into a plan.",
  "landing.getStarted": "Get started",
  "landing.feature1.title": "Get to know yourself",
  "landing.feature1.text":
    "A short quiz maps what you enjoy and what you are good at.",
  "landing.feature2.title": "Directions worth trying",
  "landing.feature2.text":
    "See career paths that fit your answers, not a random list.",
  "landing.feature3.title": "Try it, not just read about it",
  "landing.feature3.text":
    "Five-minute subject tasters and activities show you what a path feels like.",
  "landing.feature4.title": "Find your people",
  "landing.feature4.text":
    "LinkUp matches you with classmates exploring the same direction.",
  "landing.step1.title": "Sign in",
  "landing.step1.text": "Create your account to save your quiz and map.",
  "landing.step2.title": "Take the quiz",
  "landing.step2.text":
    "Answer a few questions about what you like and how you work.",
  "landing.step3.title": "See your career map",
  "landing.step3.text": "Explore directions that match you, with reasons why.",
  "landing.step4.title": "Try and connect",
  "landing.step4.text": "Taste subjects, do activities and find teammates.",
  "footer.about": "About",
  "footer.privacy": "Privacy",
  "footer.terms": "Terms",
  "footer.language": "Tiếng Việt",
  "settings.title": "Settings",
  "settings.email": "Email",
  "settings.emailNote": "This email comes from your sign-in account.",
  "settings.displayName": "Display name",
  "settings.campus": "Campus",
  "settings.grade": "Grade",
  "settings.language": "Language",
  "settings.languageEnglish": "English",
  "settings.languageVietnamese": "Tiếng Việt",
  "settings.save": "Save changes",
  "settings.error.required": "This field is required.",
  "settings.error.too_long": "This is too long.",
  "settings.error.invalid": "Choose a valid value.",
  "settings.deleteAccount": "Delete my account",
  "settings.deleteWarning":
    "Deleting your account removes everything linked to it and cannot be undone.",
  "settings.deleteConfirm": "Type DELETE to confirm",
  "settings.deleteButton": "Delete my account permanently",
  "quizChat.fallback":
    "I can't think of a suggestion right now. Try answering with what feels closest to you.",
  "careerMap.title": "Your career map",
  "careerMap.rulesNotice":
    "This map was made without AI, so it is a starting point. Come back later for a fuller map.",
  "careerMap.subjects": "Subjects to study",
  "careerMap.technicalSkills": "Technical skills to practise",
  "careerMap.softSkills": "Soft skills to practise",
  "careerMap.axis.Analytical": "Analytical",
  "careerMap.axis.Creative": "Creative",
  "careerMap.axis.Communication": "Communication",
  "careerMap.axis.Leadership": "Leadership",
  "careerMap.axis.Technical": "Technical",
  "careerMap.axis.Collaboration": "Collaboration",
  "careerMap.gaps": "Where you and your themes differ most",
  "careerMap.noGaps":
    "No gaps to work on right now — you already match your themes.",
  "careerMap.disclaimer":
    "These themes are starting points to explore, not predictions.",
  "activities.tab.all": "All",
  "activities.tab.saved": "Saved",
  "activities.tab.inProgress": "In progress",
  "activities.tab.completed": "Completed",
  "activities.example": "Example",
  "activities.empty": "No activities match your search.",
  "activities.save": "Save",
  "activities.status.saved": "Saved",
  "activities.status.inProgress": "In progress",
  "activities.status.completed": "Completed",
} as const;

export type MessageKey = keyof typeof en;

const vi: Record<MessageKey, string> = {
  "nav.dashboard": "Trang chủ",
  "nav.discover": "Khám phá",
  "nav.careerMap": "Bản đồ nghề nghiệp",
  "nav.try": "Thử môn học",
  "nav.activities": "Hoạt động",
  "nav.progress": "Tiến trình",
  "nav.linkup": "Kết nối",
  "nav.settings": "Cài đặt",
  "nav.counselor": "Tư vấn",
  "nav.partner": "Đối tác",
  "nav.admin": "Quản trị",
  "nav.signOut": "Đăng xuất",
  "nav.language": "Ngôn ngữ",
  "landing.headline": "Hiểu mình. Tìm hướng đi. Thử thật.",
  "landing.subhead":
    "Bài trắc nghiệm ngắn, bản đồ nghề nghiệp và các món thử năm phút biến tò mò thành kế hoạch.",
  "landing.getStarted": "Bắt đầu",
  "landing.feature1.title": "Hiểu chính mình",
  "landing.feature1.text":
    "Bài trắc nghiệm ngắn ghi lại điều bạn thích và thế mạnh của bạn.",
  "landing.feature2.title": "Những hướng đi đáng thử",
  "landing.feature2.text":
    "Xem các lộ trình nghề nghiệp hợp với câu trả lời của bạn.",
  "landing.feature3.title": "Thử thật, không chỉ đọc",
  "landing.feature3.text":
    "Các món thử môn học năm phút và hoạt động cho bạn cảm nhận thật.",
  "landing.feature4.title": "Tìm đồng đội",
  "landing.feature4.text":
    "LinkUp ghép bạn với bạn cùng lớp đang khám phá cùng hướng.",
  "landing.step1.title": "Đăng nhập",
  "landing.step1.text": "Tạo tài khoản để lưu bài trắc nghiệm và bản đồ của bạn.",
  "landing.step2.title": "Làm bài trắc nghiệm",
  "landing.step2.text":
    "Trả lời vài câu hỏi về điều bạn thích và cách bạn làm việc.",
  "landing.step3.title": "Xem bản đồ nghề nghiệp",
  "landing.step3.text": "Khám phá các hướng đi hợp với bạn cùng lý do.",
  "landing.step4.title": "Thử và kết nối",
  "landing.step4.text": "Thử môn học, làm hoạt động và tìm đồng đội.",
  "footer.about": "Giới thiệu",
  "footer.privacy": "Quyền riêng tư",
  "footer.terms": "Điều khoản",
  "footer.language": "English",
  "settings.title": "Cài đặt",
  "settings.email": "Email",
  "settings.emailNote": "Email này đến từ tài khoản đăng nhập của bạn.",
  "settings.displayName": "Tên hiển thị",
  "settings.campus": "Cơ sở",
  "settings.grade": "Khối lớp",
  "settings.language": "Ngôn ngữ",
  "settings.languageEnglish": "English",
  "settings.languageVietnamese": "Tiếng Việt",
  "settings.save": "Lưu thay đổi",
  "settings.error.required": "Trường này là bắt buộc.",
  "settings.error.too_long": "Giá trị quá dài.",
  "settings.error.invalid": "Giá trị không hợp lệ.",
  "settings.deleteAccount": "Xoá tài khoản",
  "settings.deleteWarning":
    "Xoá tài khoản sẽ xoá mọi thứ gắn với tài khoản của bạn và không thể khôi phục.",
  "settings.deleteConfirm": "Nhập DELETE để xác nhận",
  "settings.deleteButton": "Xoá tài khoản vĩnh viễn",
  "quizChat.fallback":
    "Mình chưa nghĩ ra gợi ý ngay bây giờ. Hãy thử chọn câu trả lời gần với cảm nhận của bạn nhất.",
  "careerMap.title": "Bản đồ nghề nghiệp của bạn",
  "careerMap.rulesNotice":
    "Bản đồ này được tạo không dùng AI nên chỉ là điểm khởi đầu. Hãy quay lại sau để có bản đồ đầy đủ hơn.",
  "careerMap.subjects": "Môn học nên học",
  "careerMap.technicalSkills": "Kỹ năng kỹ thuật nên rèn",
  "careerMap.softSkills": "Kỹ năng mềm nên rèn",
  "careerMap.axis.Analytical": "Phân tích",
  "careerMap.axis.Creative": "Sáng tạo",
  "careerMap.axis.Communication": "Giao tiếp",
  "careerMap.axis.Leadership": "Lãnh đạo",
  "careerMap.axis.Technical": "Kỹ thuật",
  "careerMap.axis.Collaboration": "Hợp tác",
  "careerMap.gaps": "Nơi bạn khác nhiều nhất so với các hướng đi",
  "careerMap.noGaps":
    "Hiện không có khoảng cách nào cần cải thiện — bạn đã hợp với các hướng đi của mình.",
  "careerMap.disclaimer":
    "Các hướng đi này là điểm khởi đầu để khám phá, không phải lời tiên đoán.",
  "activities.tab.all": "Tất cả",
  "activities.tab.saved": "Đã lưu",
  "activities.tab.inProgress": "Đang thực hiện",
  "activities.tab.completed": "Đã hoàn thành",
  "activities.example": "Ví dụ",
  "activities.empty": "Không có hoạt động nào khớp với tìm kiếm của bạn.",
  "activities.save": "Lưu",
  "activities.status.saved": "Đã lưu",
  "activities.status.inProgress": "Đang thực hiện",
  "activities.status.completed": "Đã hoàn thành",
};

export const messages = { en, vi };

export function t(locale: string, key: MessageKey): string {
  return messages[isLocale(locale) ? (locale as Locale) : "en"][key];
}

export function isLocale(locale: string): boolean {
  return (LOCALES as readonly string[]).includes(locale);
}
