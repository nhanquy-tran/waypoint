export type InspirationPerson = {
  id: string;
  name: string;
  role: { en: string; vi: string };
  theme: string;
  region: "vietnam" | "international";
  story: { en: string; vi: string };
  link: string;
};

export const PEOPLE: InspirationPerson[] = [
  {
    id: "ngo-bao-chau",
    name: "Ngô Bảo Châu",
    role: { en: "Mathematician", vi: "Nhà toán học" },
    theme: "stem-engineering",
    region: "vietnam",
    story: {
      en: "A mathematician who won the Fields Medal in 2010 for proving the fundamental lemma, a deep problem in modern mathematics.",
      vi: "Nhà toán học đoạt Huy chương Fields năm 2010 nhờ chứng minh bổ đề cơ bản, một bài toán sâu trong toán học hiện đại.",
    },
    link: "https://en.wikipedia.org/wiki/Ngo_Bao_Chau",
  },
  {
    id: "marie-curie",
    name: "Marie Curie",
    role: { en: "Physicist and chemist", vi: "Nhà vật lý và hoá học" },
    theme: "stem-engineering",
    region: "international",
    story: {
      en: "A scientist who researched radioactivity and won Nobel Prizes in both physics and chemistry.",
      vi: "Nhà khoa học nghiên cứu phóng xạ và đoạt giải Nobel ở cả hai lĩnh vực vật lý và hoá học.",
    },
    link: "https://en.wikipedia.org/wiki/Marie_Curie",
  },
  {
    id: "grace-hopper",
    name: "Grace Hopper",
    role: { en: "Computer scientist", vi: "Nhà khoa học máy tính" },
    theme: "technology",
    region: "international",
    story: {
      en: "A computer scientist who helped create early programming languages and made coding easier to read and write.",
      vi: "Nhà khoa học máy tính góp phần tạo ra những ngôn ngữ lập trình đầu tiên và giúp việc lập trình dễ đọc, dễ viết hơn.",
    },
    link: "https://en.wikipedia.org/wiki/Grace_Hopper",
  },
  {
    id: "linus-torvalds",
    name: "Linus Torvalds",
    role: { en: "Software engineer", vi: "Kỹ sư phần mềm" },
    theme: "technology",
    region: "international",
    story: {
      en: "A software engineer who created the Linux operating system and the Git version-control tool used by developers worldwide.",
      vi: "Kỹ sư phần mềm tạo ra hệ điều hành Linux và công cụ quản lý mã nguồn Git được lập trình viên khắp thế giới dùng.",
    },
    link: "https://en.wikipedia.org/wiki/Linus_Torvalds",
  },
  {
    id: "ton-that-tung",
    name: "Tôn Thất Tùng",
    role: { en: "Surgeon", vi: "Bác sĩ phẫu thuật" },
    theme: "healthcare",
    region: "vietnam",
    story: {
      en: "A surgeon known for developing a method of liver surgery and for his research on liver anatomy.",
      vi: "Bác sĩ phẫu thuật nổi tiếng với phương pháp mổ gan và các nghiên cứu về giải phẫu gan.",
    },
    link: "https://en.wikipedia.org/wiki/Ton_That_Tung",
  },
  {
    id: "virginia-apgar",
    name: "Virginia Apgar",
    role: { en: "Doctor", vi: "Bác sĩ" },
    theme: "healthcare",
    region: "international",
    story: {
      en: "A doctor who created the Apgar score, a quick check used around the world to see how healthy a newborn baby is.",
      vi: "Bác sĩ tạo ra chỉ số Apgar, cách kiểm tra nhanh được dùng khắp thế giới để đánh giá sức khoẻ trẻ sơ sinh.",
    },
    link: "https://en.wikipedia.org/wiki/Virginia_Apgar",
  },
  {
    id: "trinh-cong-son",
    name: "Trịnh Công Sơn",
    role: { en: "Songwriter", vi: "Nhạc sĩ" },
    theme: "arts-creative",
    region: "vietnam",
    story: {
      en: "A songwriter who wrote hundreds of songs that many Vietnamese people still sing and love today.",
      vi: "Nhạc sĩ viết hàng trăm ca khúc mà đến nay nhiều người Việt vẫn hát và yêu thích.",
    },
    link: "https://en.wikipedia.org/wiki/Trinh_Cong_Son",
  },
  {
    id: "frida-kahlo",
    name: "Frida Kahlo",
    role: { en: "Painter", vi: "Hoạ sĩ" },
    theme: "arts-creative",
    region: "international",
    story: {
      en: "A painter known for her self-portraits and for using bright colours and symbols from Mexican culture.",
      vi: "Hoạ sĩ nổi tiếng với tranh tự hoạ, màu sắc rực rỡ và biểu tượng từ văn hoá Mexico.",
    },
    link: "https://en.wikipedia.org/wiki/Frida_Kahlo",
  },
  {
    id: "pham-nhat-vuong",
    name: "Phạm Nhật Vượng",
    role: { en: "Entrepreneur", vi: "Doanh nhân" },
    theme: "business",
    region: "vietnam",
    story: {
      en: "An entrepreneur who built Vingroup, one of Vietnam's largest companies, across property, retail and technology.",
      vi: "Doanh nhân xây dựng Vingroup, một trong những tập đoàn lớn nhất Việt Nam, hoạt động trong bất động sản, bán lẻ và công nghệ.",
    },
    link: "https://en.wikipedia.org/wiki/Pham_Nhat_Vuong",
  },
  {
    id: "indra-nooyi",
    name: "Indra Nooyi",
    role: { en: "Business leader", vi: "Nhà lãnh đạo doanh nghiệp" },
    theme: "business",
    region: "international",
    story: {
      en: "A business leader who was CEO of PepsiCo and is known for building global brands and mentoring future leaders.",
      vi: "Nhà lãnh đạo doanh nghiệp từng làm CEO của PepsiCo, nổi tiếng với việc xây dựng thương hiệu toàn cầu và dìu dắt lãnh đạo tương lai.",
    },
    link: "https://en.wikipedia.org/wiki/Indra_Nooyi",
  },
  {
    id: "nguyen-ngoc-ky",
    name: "Nguyễn Ngọc Ký",
    role: { en: "Teacher and writer", vi: "Nhà giáo và nhà văn" },
    theme: "education-social",
    region: "vietnam",
    story: {
      en: "A teacher who learned to write with his feet and spent his life teaching and encouraging students in Vietnam.",
      vi: "Nhà giáo tập viết bằng chân và dành cả đời để dạy học và truyền động lực cho học sinh Việt Nam.",
    },
    link: "https://en.wikipedia.org/wiki/Nguyen_Ngoc_Ky",
  },
  {
    id: "malala-yousafzai",
    name: "Malala Yousafzai",
    role: { en: "Education activist", vi: "Nhà hoạt động giáo dục" },
    theme: "education-social",
    region: "international",
    story: {
      en: "An activist who campaigns for every girl's right to go to school and won the Nobel Peace Prize.",
      vi: "Nhà hoạt động đấu tranh cho quyền đến trường của mọi bé gái và đoạt giải Nobel Hoà bình.",
    },
    link: "https://en.wikipedia.org/wiki/Malala_Yousafzai",
  },
  {
    id: "jane-goodall",
    name: "Jane Goodall",
    role: { en: "Primatologist", vi: "Nhà nghiên cứu linh trưởng" },
    theme: "environment",
    region: "international",
    story: {
      en: "A scientist who studied chimpanzees in the wild for decades and now works to protect animals and their habitats.",
      vi: "Nhà khoa học nghiên cứu tinh tinh ngoài tự nhiên suốt nhiều thập kỷ và nay hoạt động bảo vệ động vật cùng môi trường sống của chúng.",
    },
    link: "https://en.wikipedia.org/wiki/Jane_Goodall",
  },
  {
    id: "wangari-maathai",
    name: "Wangari Maathai",
    role: { en: "Environmental activist", vi: "Nhà hoạt động môi trường" },
    theme: "environment",
    region: "international",
    story: {
      en: "An activist who founded the Green Belt Movement, planting millions of trees, and won the Nobel Peace Prize.",
      vi: "Nhà hoạt động sáng lập Phong trào Vành đai Xanh, trồng hàng triệu cây xanh và đoạt giải Nobel Hoà bình.",
    },
    link: "https://en.wikipedia.org/wiki/Wangari_Maathai",
  },
  {
    id: "oprah-winfrey",
    name: "Oprah Winfrey",
    role: { en: "Talk show host", vi: "Người dẫn chương trình" },
    theme: "media-communication",
    region: "international",
    story: {
      en: "A talk show host who built a media company and is known for interviews that reach millions of people.",
      vi: "Người dẫn chương trình xây dựng một công ty truyền thông và nổi tiếng với các cuộc phỏng vấn đến với hàng triệu người.",
    },
    link: "https://en.wikipedia.org/wiki/Oprah_Winfrey",
  },
  {
    id: "walt-disney",
    name: "Walt Disney",
    role: { en: "Animator and entrepreneur", vi: "Nhà làm phim hoạt hình và doanh nhân" },
    theme: "media-communication",
    region: "international",
    story: {
      en: "An animator who created beloved cartoon characters and built a studio that shaped animated films.",
      vi: "Nhà làm phim hoạt hình tạo ra các nhân vật hoạt hình được yêu thích và xây dựng hãng phim định hình dòng phim hoạt hình.",
    },
    link: "https://en.wikipedia.org/wiki/Walt_Disney",
  },
];

export function peopleForThemes(themeIds: string[]): InspirationPerson[] {
  if (themeIds.length === 0) return [...PEOPLE];
  return themeIds.flatMap((id) => PEOPLE.filter((p) => p.theme === id));
}
