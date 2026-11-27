export type LocalisedText = { en: string; vi: string };

export type ChoiceTasterQuestion = {
  id: string;
  kind: "choice";
  prompt: LocalisedText;
  options: { id: string; label: LocalisedText }[];
  answer: string;
};

export type OrderTasterQuestion = {
  id: string;
  kind: "order";
  prompt: LocalisedText;
  items: { id: string; label: LocalisedText }[];
  answer: string[];
};

export type TasterQuestion = ChoiceTasterQuestion | OrderTasterQuestion;

export type Taster = {
  id: string;
  title: LocalisedText;
  minutes: number;
  read: LocalisedText;
  questions: TasterQuestion[];
  tryAtHome: LocalisedText;
};

export const TASTERS: Taster[] = [
  {
    id: "maths",
    title: { en: "Maths at the market", vi: "Toán học ngoài chợ" },
    minutes: 5,
    read: {
      en: "On a Saturday morning at Ngoc Ha market in Hanoi, Linh helps her aunt sell vegetables before school. A customer buys two and a half kilograms of tomatoes at 18,000 dong a kilo and hands over a 100,000-dong note. Linh works out the change in her head, then splits a bag of morning glory into three equal bunches so each weighs the same. Her aunt points at a sack of rice and asks, 'If a family eats 900 grams a day, how many days will a ten-kilo bag last?' Linh scratches numbers into the dust on the stall floor with a stick. Maths is not only in textbooks; it is in the change you count, the recipe you halve and the bus timetable you read. Accountants, engineers and data scientists all use the same habits: notice the numbers, find a pattern and check that the answer makes sense. These three small problems let you try those habits for yourself.",
      vi: "Sáng thứ Bảy ở chợ Ngọc Hà, Linh phụ dì bán rau trước giờ học. Một khách mua hai ký rưỡi cà chua giá 18.000 đồng một ký và đưa tờ 100.000 đồng. Linh nhẩm tiền thối, rồi chia túi rau muống thành ba mớ bằng nhau. Dì chỉ bao gạo và hỏi: 'Mỗi ngày ăn 900 gam thì bao mười ký dùng được mấy ngày?' Linh lấy que viết số xuống nền. Toán học không chỉ ở trong sách; nó ở tiền thối bạn đếm, công thức bạn chia đôi và bảng giờ xe buýt bạn đọc. Kế toán, kỹ sư và nhà khoa học dữ liệu đều dùng chung thói quen: nhìn ra con số, tìm quy luật và kiểm tra xem đáp án có hợp lý không.",
    },
    questions: [
      {
        id: "cost",
        kind: "choice",
        prompt: { en: "A kilo of tomatoes costs 18,000 dong. How much do 3 kilos cost?", vi: "Một ký cà chua giá 18.000 đồng. Ba ký giá bao nhiêu?" },
        options: [
          { id: "a", label: { en: "54,000 dong", vi: "54.000 đồng" } },
          { id: "b", label: { en: "48,000 dong", vi: "48.000 đồng" } },
          { id: "c", label: { en: "60,000 dong", vi: "60.000 đồng" } },
          { id: "d", label: { en: "5,400 dong", vi: "5.400 đồng" } },
        ],
        answer: "a",
      },
      {
        id: "share",
        kind: "choice",
        prompt: { en: "You split a 12-slice cake evenly among 4 friends. What fraction of the cake does each friend get?", vi: "Bạn chia đều một chiếc bánh 12 miếng cho 4 người bạn. Mỗi người nhận được mấy phần của chiếc bánh?" },
        options: [
          { id: "a", label: { en: "1/3", vi: "1/3" } },
          { id: "b", label: { en: "1/4", vi: "1/4" } },
          { id: "c", label: { en: "1/12", vi: "1/12" } },
          { id: "d", label: { en: "1/2", vi: "1/2" } },
        ],
        answer: "b",
      },
      {
        id: "word-problem",
        kind: "order",
        prompt: { en: "Put the steps for solving a word problem in order.", vi: "Sắp xếp các bước giải một bài toán đố theo đúng thứ tự." },
        items: [
          { id: "read", label: { en: "Read the question carefully", vi: "Đọc kỹ đề bài" } },
          { id: "plan", label: { en: "Choose a method", vi: "Chọn cách giải" } },
          { id: "solve", label: { en: "Do the calculation", vi: "Thực hiện phép tính" } },
          { id: "check", label: { en: "Check the answer makes sense", vi: "Kiểm tra đáp án có hợp lý không" } },
        ],
        answer: ["read", "plan", "solve", "check"],
      },
    ],
    tryAtHome: {
      en: "Next time you pay at a shop, work out the change before the cashier tells you.",
      vi: "Lần tới khi trả tiền ở cửa hàng, hãy tự nhẩm tiền thối trước khi người bán nói.",
    },
  },
  {
    id: "science",
    title: { en: "Science in the kitchen", vi: "Khoa học trong bếp" },
    minutes: 5,
    read: {
      en: "Binh's grandmother soaks mung beans overnight, then covers them with a damp cloth. Two days later, tiny white sprouts push through the beans. 'Why do they grow without soil?' Binh wonders. She sets up an experiment: one jar of beans gets water and sunlight, a second jar gets water but stays inside a dark cupboard, and a third jar gets no water at all. Every morning she measures the sprouts and writes the numbers in a notebook. She discovers that beans need water to begin growing, and that light changes their colour but not the first sprouting. Science is exactly this: ask a question, change one thing at a time, and watch what happens. Chemists, doctors and engineers use the same careful habit in their labs and hospitals. In this taster you will make a prediction, read a small experiment and put its steps in order, the way a scientist works.",
      vi: "Bà của Bình ngâm đậu xanh qua đêm rồi phủ khăn ẩm. Hai ngày sau, những mầm trắng nhỏ nhú ra. 'Vì sao đậu mọc mà không cần đất?' Bình thắc mắc. Bạn làm một thí nghiệm: một hũ đậu được tưới nước và để ngoài nắng, hũ thứ hai được tưới nước nhưng để trong tủ tối, hũ thứ ba không có nước. Mỗi sáng Bình đo mầm và ghi số vào vở. Bạn phát hiện đậu cần nước để bắt đầu nảy mầm, còn ánh sáng làm đổi màu chứ không phải là thứ đầu tiên giúp mầm mọc. Khoa học chính là thế: đặt câu hỏi, chỉ thay đổi một thứ mỗi lần, rồi quan sát điều xảy ra.",
    },
    questions: [
      {
        id: "variable",
        kind: "choice",
        prompt: { en: "In Binh's experiment, what is the one thing she changes between the two jars that both get water?", vi: "Trong thí nghiệm của Bình, điều duy nhất thay đổi giữa hai hũ đều được tưới nước là gì?" },
        options: [
          { id: "a", label: { en: "The amount of water", vi: "Lượng nước" } },
          { id: "b", label: { en: "The amount of light", vi: "Lượng ánh sáng" } },
          { id: "c", label: { en: "The type of bean", vi: "Loại đậu" } },
          { id: "d", label: { en: "The size of the jar", vi: "Kích thước của hũ" } },
        ],
        answer: "b",
      },
      {
        id: "steps",
        kind: "order",
        prompt: { en: "Put the steps of a simple experiment in order.", vi: "Sắp xếp các bước của một thí nghiệm đơn giản theo đúng thứ tự." },
        items: [
          { id: "question", label: { en: "Ask a question", vi: "Đặt câu hỏi" } },
          { id: "change", label: { en: "Change one thing", vi: "Thay đổi một yếu tố" } },
          { id: "observe", label: { en: "Observe and measure", vi: "Quan sát và đo đạc" } },
          { id: "record", label: { en: "Record the results", vi: "Ghi lại kết quả" } },
        ],
        answer: ["question", "change", "observe", "record"],
      },
      {
        id: "dissolve",
        kind: "choice",
        prompt: { en: "A spoon of sugar disappears when stirred into warm water. This is an example of…", vi: "Một thìa đường biến mất khi khuấy vào nước ấm. Đây là ví dụ của…" },
        options: [
          { id: "a", label: { en: "Melting", vi: "Sự nóng chảy" } },
          { id: "b", label: { en: "Dissolving", vi: "Sự hòa tan" } },
          { id: "c", label: { en: "Boiling", vi: "Sự sôi" } },
          { id: "d", label: { en: "Freezing", vi: "Sự đông đặc" } },
        ],
        answer: "b",
      },
    ],
    tryAtHome: {
      en: "Soak a few mung beans on damp cotton and watch what happens over two days.",
      vi: "Ngâm vài hạt đậu xanh trên bông ẩm và quan sát điều gì xảy ra trong hai ngày.",
    },
  },
  {
    id: "writing",
    title: { en: "Writing a story", vi: "Viết một câu chuyện" },
    minutes: 5,
    read: {
      en: "Mai has one evening to write a short story for her school's online magazine. She stares at the blank page, then remembers what her teacher said: every good story has a beginning that introduces a character, a problem that pulls the reader in, and an ending where something changes. She thinks of her own walk to school through the rain last week, and turns it into a story about a girl who finds a lost dog near the temple gate. Writing is not about being perfect on the first try; it is about choosing strong words and then shaping the sentences again. Journalists, novelists and screenwriters all rewrite more than they think. In this taster you will look for strong verbs, choose the right part of a story and put a simple plot in order.",
      vi: "Mai có một buổi tối để viết một truyện ngắn cho tạp chí trực tuyến của trường. Bạn nhìn trang giấy trắng rồi nhớ lời cô giáo: một câu chuyện hay cần phần mở đầu giới thiệu nhân vật, một vấn đề lôi cuốn người đọc, và một kết thúc có điều gì đó thay đổi. Mai nhớ lại lần đi bộ đến trường dưới mưa tuần trước và biến nó thành câu chuyện về một cô bé tìm thấy chú chó lạc gần cổng chùa. Viết không phải là hoàn hảo ngay từ lần đầu; mà là chọn từ ngữ mạnh rồi gọt giũa câu văn.",
    },
    questions: [
      {
        id: "opening",
        kind: "choice",
        prompt: { en: "Which part of a story usually introduces the main character and setting?", vi: "Phần nào của một câu chuyện thường giới thiệu nhân vật chính và bối cảnh?" },
        options: [
          { id: "a", label: { en: "The climax", vi: "Cao trào" } },
          { id: "b", label: { en: "The beginning", vi: "Phần mở đầu" } },
          { id: "c", label: { en: "The ending", vi: "Phần kết" } },
          { id: "d", label: { en: "The title", vi: "Nhan đề" } },
        ],
        answer: "b",
      },
      {
        id: "verbs",
        kind: "choice",
        prompt: { en: "Which sentence uses the strongest verb?", vi: "Câu nào dùng động từ mạnh nhất?" },
        options: [
          { id: "a", label: { en: "The dog went down the road.", vi: "Chú chó đi xuống đường." } },
          { id: "b", label: { en: "The dog raced down the road.", vi: "Chú chó phóng xuống đường." } },
          { id: "c", label: { en: "The dog was on the road.", vi: "Chú chó ở trên đường." } },
          { id: "d", label: { en: "The dog did something on the road.", vi: "Chú chó làm gì đó trên đường." } },
        ],
        answer: "b",
      },
      {
        id: "plot",
        kind: "order",
        prompt: { en: "Put the parts of a simple story in order.", vi: "Sắp xếp các phần của một câu chuyện đơn giản theo đúng thứ tự." },
        items: [
          { id: "beginning", label: { en: "Introduce the character and setting", vi: "Giới thiệu nhân vật và bối cảnh" } },
          { id: "problem", label: { en: "Introduce a problem", vi: "Nêu ra một vấn đề" } },
          { id: "climax", label: { en: "Reach the most tense moment", vi: "Đạt đến khoảnh khắc căng thẳng nhất" } },
          { id: "resolution", label: { en: "Show how it is resolved", vi: "Cho thấy vấn đề được giải quyết" } },
        ],
        answer: ["beginning", "problem", "climax", "resolution"],
      },
    ],
    tryAtHome: {
      en: "Rewrite one boring sentence from a school text so it uses a stronger verb.",
      vi: "Viết lại một câu nhạt nhẽo trong bài học sao cho nó dùng động từ mạnh hơn.",
    },
  },
  {
    id: "history",
    title: { en: "History detective", vi: "Thám tử lịch sử" },
    minutes: 5,
    read: {
      en: "An old wooden house in Hoi An has a box of letters from 1945, a faded school photo and a broken bicycle bell. A historian kneels beside the box and asks questions: who wrote these letters, why were they kept, and what do they tell us that a textbook might miss? History is not just memorising dates; it is detective work with evidence. A letter written by your grandmother is a primary source, a document from the time itself. A documentary made last year is a secondary source, created long after. When two accounts of the same event disagree, historians ask why: witnesses notice different things and remember differently. In this taster you will sort sources, put events in time order and decide why accounts can clash.",
      vi: "Một ngôi nhà gỗ cũ ở Hội An có một hộp thư từ năm 1945, một tấm ảnh học sinh đã phai màu và một chiếc chuông xe đạp hỏng. Một nhà sử học quỳ bên hộp và đặt câu hỏi: ai đã viết những bức thư này, vì sao chúng được giữ lại, và chúng kể điều gì mà sách giáo khoa có thể bỏ sót? Lịch sử không chỉ là học thuộc ngày tháng; đó là công việc điều tra bằng chứng cứ. Một bức thư do bà của bạn viết là nguồn sơ cấp, tài liệu từ chính thời điểm đó. Một bộ phim tài liệu làm năm ngoái là nguồn thứ cấp, được tạo ra rất lâu sau đó.",
    },
    questions: [
      {
        id: "source",
        kind: "choice",
        prompt: { en: "Which source is a primary source about your grandmother's childhood?", vi: "Nguồn nào là nguồn sơ cấp về thời thơ ấu của bà bạn?" },
        options: [
          { id: "a", label: { en: "A history textbook", vi: "Một cuốn sách giáo khoa lịch sử" } },
          { id: "b", label: { en: "A letter she wrote at the time", vi: "Một bức thư bà viết vào thời điểm đó" } },
          { id: "c", label: { en: "A documentary made last year", vi: "Một bộ phim tài liệu làm năm ngoái" } },
          { id: "d", label: { en: "A Wikipedia article", vi: "Một bài viết trên Wikipedia" } },
        ],
        answer: "b",
      },
      {
        id: "timeline",
        kind: "order",
        prompt: { en: "Put these events in time order, from earliest to latest.", vi: "Sắp xếp các sự kiện theo thứ tự thời gian, từ sớm nhất đến muộn nhất." },
        items: [
          { id: "dong-son", label: { en: "Dong Son drums are made (about 2,000 years ago)", vi: "Trống đồng Đông Sơn được đúc (khoảng 2.000 năm trước)" } },
          { id: "independence", label: { en: "Vietnam declares independence (1945)", vi: "Việt Nam tuyên bố độc lập (1945)" } },
          { id: "smartphone", label: { en: "The first smartphones appear (2000s)", vi: "Điện thoại thông minh đầu tiên xuất hiện (thập niên 2000)" } },
          { id: "today", label: { en: "You start this taster", vi: "Bạn bắt đầu món thử này" } },
        ],
        answer: ["dong-son", "independence", "smartphone", "today"],
      },
      {
        id: "clash",
        kind: "choice",
        prompt: { en: "A historian reads two different accounts of the same battle. Why might they differ?", vi: "Một nhà sử học đọc hai bản tường thuật khác nhau về cùng một trận đánh. Vì sao chúng có thể khác nhau?" },
        options: [
          { id: "a", label: { en: "Witnesses notice and remember things differently", vi: "Các nhân chứng chú ý và ghi nhớ mọi thứ khác nhau" } },
          { id: "b", label: { en: "One of them must be a lie", vi: "Một trong hai chắc chắn là nói dối" } },
          { id: "c", label: { en: "History is always made up", vi: "Lịch sử luôn được bịa ra" } },
          { id: "d", label: { en: "Older accounts are always correct", vi: "Bản tường thuật cũ hơn luôn đúng" } },
        ],
        answer: "a",
      },
    ],
    tryAtHome: {
      en: "Ask a grandparent about one object they kept from long ago and why they kept it.",
      vi: "Hỏi ông bà về một đồ vật họ giữ từ lâu và lý do họ giữ nó.",
    },
  },
  {
    id: "design",
    title: { en: "Design a poster", vi: "Thiết kế một tấm áp phích" },
    minutes: 5,
    read: {
      en: "Lan's class is organising a school festival, and Lan has one A3 sheet of paper to make the poster. She wants everyone passing by to know the time and place in a second. She picks one strong photo of a dragon dance, writes the title in large dark letters on a pale background, and leaves the edges empty so the eye knows where to look first. Design is about choices: which colours contrast, which words are biggest, and what to leave out. Graphic designers, architects and product makers all ask the same question: what should people notice first? In this taster you will choose strong contrasts, protect empty space and pick the most effective poster idea.",
      vi: "Lớp của Lan tổ chức hội xuân, và Lan có một tờ giấy A3 để làm áp phích. Bạn muốn ai đi ngang qua cũng biết ngay giờ và địa điểm trong một giây. Lan chọn một bức ảnh múa lân nổi bật, viết tiêu đề bằng chữ to, tối màu trên nền nhạt, và để trống các mép giấy để mắt biết nhìn vào đâu trước. Thiết kế là những lựa chọn: màu nào tương phản, chữ nào to nhất, và nên bỏ điều gì. Họa sĩ thiết kế đồ họa, kiến trúc sư và người làm sản phẩm đều hỏi cùng một câu: mọi người nên chú ý điều gì trước tiên?",
    },
    questions: [
      {
        id: "contrast",
        kind: "choice",
        prompt: { en: "Which pair gives the strongest contrast for text on a light background?", vi: "Cặp màu nào cho độ tương phản mạnh nhất cho chữ trên nền sáng?" },
        options: [
          { id: "a", label: { en: "Dark text on white", vi: "Chữ tối màu trên nền trắng" } },
          { id: "b", label: { en: "Yellow text on white", vi: "Chữ vàng trên nền trắng" } },
          { id: "c", label: { en: "Light grey text on white", vi: "Chữ xám nhạt trên nền trắng" } },
          { id: "d", label: { en: "White text on white", vi: "Chữ trắng trên nền trắng" } },
        ],
        answer: "a",
      },
      {
        id: "space",
        kind: "choice",
        prompt: { en: "Why should a poster have empty space around the title?", vi: "Vì sao áp phích nên có khoảng trống quanh tiêu đề?" },
        options: [
          { id: "a", label: { en: "It lets the eye rest and shows what matters", vi: "Nó cho mắt nghỉ và làm nổi bật điều quan trọng" } },
          { id: "b", label: { en: "To save ink", vi: "Để tiết kiệm mực" } },
          { id: "c", label: { en: "Because empty space is a mistake", vi: "Vì khoảng trống là một lỗi" } },
          { id: "d", label: { en: "To make the poster heavier", vi: "Để làm áp phích nặng hơn" } },
        ],
        answer: "a",
      },
      {
        id: "grab",
        kind: "choice",
        prompt: { en: "A poster for a music night should first grab attention with…", vi: "Một áp phích cho đêm nhạc nên thu hút sự chú ý trước tiên bằng…" },
        options: [
          { id: "a", label: { en: "A large, clear title and one strong image", vi: "Tiêu đề to, rõ và một hình ảnh ấn tượng" } },
          { id: "b", label: { en: "As many photos as possible", vi: "Càng nhiều ảnh càng tốt" } },
          { id: "c", label: { en: "Lots of small text", vi: "Nhiều chữ nhỏ" } },
          { id: "d", label: { en: "Every colour available", vi: "Mọi màu sắc có thể" } },
        ],
        answer: "a",
      },
    ],
    tryAtHome: {
      en: "Look at three posters around you and say which element you noticed first.",
      vi: "Nhìn ba tấm áp phích quanh bạn và nói xem bạn chú ý yếu tố nào trước tiên.",
    },
  },
  {
    id: "music",
    title: { en: "Feel the beat", vi: "Cảm nhận nhịp điệu" },
    minutes: 5,
    read: {
      en: "Every Monday after school, Hieu joins the school drum team in the yard. The teacher claps a slow beat and asks the team to copy it, then speeds it up. Hieu learns that tempo is how fast or slow the music moves, and that half of the team must wait while the other half plays so the rhythm does not rush. At home he taps the table and counts 'one, two, three, four' while his little sister claps on every second beat. Music is maths you can feel: notes have lengths, beats repeat, and players must agree on the pulse. Musicians, sound engineers and teachers all train this sense of timing. In this taster you will reason about tempo, note lengths and what happens when players fall out of sync.",
      vi: "Mỗi chiều thứ Hai sau giờ học, Hiếu tham gia đội trống của trường ở sân. Thầy vỗ một nhịp chậm và yêu cầu cả đội làm theo, rồi tăng dần tốc độ. Hiếu học được rằng nhịp độ là âm nhạc di chuyển nhanh hay chậm, và một nửa đội phải chờ trong khi nửa kia chơi để nhịp không bị dồn. Ở nhà bạn gõ bàn và đếm 'một, hai, ba, bốn' trong khi em gái vỗ tay vào mỗi nhịp thứ hai. Âm nhạc là toán học mà bạn có thể cảm nhận: nốt có độ dài, nhịp lặp lại, và người chơi phải thống nhất mạch chung.",
    },
    questions: [
      {
        id: "tempo",
        kind: "choice",
        prompt: { en: "What does tempo describe in music?", vi: "Nhịp độ (tempo) mô tả điều gì trong âm nhạc?" },
        options: [
          { id: "a", label: { en: "How fast or slow the music is", vi: "Âm nhạc nhanh hay chậm" } },
          { id: "b", label: { en: "How loud the music is", vi: "Âm nhạc to hay nhỏ" } },
          { id: "c", label: { en: "The words of the song", vi: "Lời bài hát" } },
          { id: "d", label: { en: "The size of the instrument", vi: "Kích thước của nhạc cụ" } },
        ],
        answer: "a",
      },
      {
        id: "notes",
        kind: "choice",
        prompt: { en: "Which note lasts twice as long as a quarter note?", vi: "Nốt nào có độ dài gấp đôi một nốt đen?" },
        options: [
          { id: "a", label: { en: "An eighth note", vi: "Một nốt móc đơn" } },
          { id: "b", label: { en: "A half note", vi: "Một nốt trắng" } },
          { id: "c", label: { en: "A sixteenth note", vi: "Một nốt móc kép" } },
          { id: "d", label: { en: "A rest", vi: "Một dấu lặng" } },
        ],
        answer: "b",
      },
      {
        id: "sync",
        kind: "choice",
        prompt: { en: "When musicians play together and one player rushes ahead, the music sounds…", vi: "Khi các nhạc công chơi cùng nhau mà một người đánh nhanh hơn, âm nhạc nghe…" },
        options: [
          { id: "a", label: { en: "messy because the players are out of sync", vi: "lộn xộn vì các người chơi không khớp nhau" } },
          { id: "b", label: { en: "perfectly fine", vi: "hoàn toàn ổn" } },
          { id: "c", label: { en: "slower than before", vi: "chậm hơn trước" } },
          { id: "d", label: { en: "louder than before", vi: "to hơn trước" } },
        ],
        answer: "a",
      },
    ],
    tryAtHome: {
      en: "Clap a steady beat and have a friend clap twice as fast without rushing.",
      vi: "Vỗ một nhịp đều và nhờ một người bạn vỗ nhanh gấp đôi mà không bị dồn.",
    },
  },
  {
    id: "coding",
    title: { en: "Think like a coder", vi: "Suy nghĩ như lập trình viên" },
    minutes: 5,
    read: {
      en: "Thao wants to help her uncle's small shop add up the day's takings, so she writes a tiny program on the family computer. She starts by breaking the job into steps: ask for the amount, add it to the total, and show the result. Her first version prints 3 when she expected 4, and she spends ten minutes looking for the mistake before she finds a plus sign that should have been a minus. Coding is not magic; it is careful thinking. You understand the problem, plan the steps, write the code, then test and fix it until it behaves. Software developers, game makers and data analysts all spend more time thinking and debugging than typing. In this taster you will plan a task, order the coding steps and spot the likely cause of a bug.",
      vi: "Thảo muốn giúp cửa hàng nhỏ của chú mình cộng tiền thu trong ngày, nên bạn viết một chương trình nhỏ trên máy tính ở nhà. Bạn bắt đầu bằng cách chia công việc thành các bước: hỏi số tiền, cộng vào tổng, rồi hiện kết quả. Phiên bản đầu tiên in ra 3 trong khi bạn mong đợi 4, và bạn mất mười phút tìm lỗi trước khi phát hiện một dấu cộng lẽ ra phải là dấu trừ. Lập trình không phải phép màu; đó là suy nghĩ cẩn thận. Bạn hiểu vấn đề, lên kế hoạch các bước, viết mã, rồi kiểm thử và sửa cho đến khi nó chạy đúng.",
    },
    questions: [
      {
        id: "plan",
        kind: "choice",
        prompt: { en: "Your program should greet the user by name. What is a good first step?", vi: "Chương trình của bạn cần chào người dùng bằng tên. Bước đầu tiên tốt là gì?" },
        options: [
          { id: "a", label: { en: "Break the task into small steps", vi: "Chia công việc thành các bước nhỏ" } },
          { id: "b", label: { en: "Write the whole thing at once", vi: "Viết toàn bộ cùng một lúc" } },
          { id: "c", label: { en: "Skip testing", vi: "Bỏ qua việc kiểm thử" } },
          { id: "d", label: { en: "Guess the answer", vi: "Đoán kết quả" } },
        ],
        answer: "a",
      },
      {
        id: "steps",
        kind: "order",
        prompt: { en: "Put these coding steps in order.", vi: "Sắp xếp các bước lập trình theo đúng thứ tự." },
        items: [
          { id: "understand", label: { en: "Understand the problem", vi: "Hiểu vấn đề" } },
          { id: "plan", label: { en: "Plan the steps", vi: "Lên kế hoạch các bước" } },
          { id: "write", label: { en: "Write the code", vi: "Viết mã" } },
          { id: "test", label: { en: "Test and fix", vi: "Kiểm thử và sửa lỗi" } },
        ],
        answer: ["understand", "plan", "write", "test"],
      },
      {
        id: "bug",
        kind: "choice",
        prompt: { en: "A program keeps printing 3 when you expect 4. The most likely cause is…", vi: "Một chương trình cứ in ra 3 khi bạn mong đợi 4. Nguyên nhân nhiều khả năng nhất là…" },
        options: [
          { id: "a", label: { en: "a mistake in the calculation or logic", vi: "một lỗi trong phép tính hoặc logic" } },
          { id: "b", label: { en: "the computer is broken", vi: "máy tính bị hỏng" } },
          { id: "c", label: { en: "you need more memory", vi: "bạn cần thêm bộ nhớ" } },
          { id: "d", label: { en: "the screen is too small", vi: "màn hình quá nhỏ" } },
        ],
        answer: "a",
      },
    ],
    tryAtHome: {
      en: "Write the steps to make your favourite snack, then ask someone to follow them exactly.",
      vi: "Viết các bước làm món ăn vặt bạn thích, rồi nhờ ai đó làm theo đúng từng bước.",
    },
  },
  {
    id: "sport",
    title: { en: "Train smart", vi: "Luyện tập thông minh" },
    minutes: 5,
    read: {
      en: "Before every football match, Minh's team runs slowly around the pitch, then swings their arms and legs. Minh used to think this was just a ritual, until the coach explained: a warm-up raises the heart rate gently and gets blood to the muscles, so the body is ready for sprints. After the match they jog again and stretch, which helps the muscles recover. Training is not only about running harder; it is a sequence: warm up, do the main work, cool down, then rest and drink water. Coaches, physiotherapists and athletes plan this order on purpose. In this taster you will work out why we warm up, put a training session in order and choose the best way to recover.",
      vi: "Trước mỗi trận bóng đá, đội của Minh chạy chậm quanh sân rồi vung tay, vung chân. Minh từng nghĩ đó chỉ là thói quen, cho đến khi huấn luyện viên giải thích: khởi động làm nhịp tim tăng dần và đưa máu đến các cơ, để cơ thể sẵn sàng cho những pha chạy nước rút. Sau trận, cả đội lại chạy nhẹ và giãn cơ, giúp cơ bắp phục hồi. Luyện tập không chỉ là chạy mạnh hơn; đó là một chuỗi: khởi động, tập chính, thả lỏng, rồi nghỉ ngơi và uống nước.",
    },
    questions: [
      {
        id: "warmup",
        kind: "choice",
        prompt: { en: "Why do we warm up before running hard?", vi: "Vì sao chúng ta khởi động trước khi chạy nhanh?" },
        options: [
          { id: "a", label: { en: "To raise the heart rate slowly and reduce injury risk", vi: "Để nhịp tim tăng dần và giảm nguy cơ chấn thương" } },
          { id: "b", label: { en: "To waste time", vi: "Để giết thời gian" } },
          { id: "c", label: { en: "To cool down", vi: "Để thả lỏng" } },
          { id: "d", label: { en: "To feel tired sooner", vi: "Để nhanh mệt hơn" } },
        ],
        answer: "a",
      },
      {
        id: "session",
        kind: "order",
        prompt: { en: "Put a simple training session in order.", vi: "Sắp xếp một buổi tập đơn giản theo đúng thứ tự." },
        items: [
          { id: "warmup", label: { en: "Warm up", vi: "Khởi động" } },
          { id: "main", label: { en: "Do the main drills or activity", vi: "Tập bài chính" } },
          { id: "cooldown", label: { en: "Cool down", vi: "Thả lỏng" } },
          { id: "stretch", label: { en: "Stretch", vi: "Giãn cơ" } },
        ],
        answer: ["warmup", "main", "cooldown", "stretch"],
      },
      {
        id: "recover",
        kind: "choice",
        prompt: { en: "After a hard session, the best way to recover is…", vi: "Sau một buổi tập nặng, cách phục hồi tốt nhất là…" },
        options: [
          { id: "a", label: { en: "Rest, drink water and sleep well", vi: "Nghỉ ngơi, uống nước và ngủ đủ giấc" } },
          { id: "b", label: { en: "Keep running all night", vi: "Chạy suốt đêm" } },
          { id: "c", label: { en: "Skip all food", vi: "Bỏ hết đồ ăn" } },
          { id: "d", label: { en: "Exercise harder immediately", vi: "Tập nặng hơn ngay lập tức" } },
        ],
        answer: "a",
      },
    ],
    tryAtHome: {
      en: "Before your next game or run, do a five-minute warm-up and notice the difference.",
      vi: "Trước buổi chơi thể thao tiếp theo, hãy khởi động năm phút và để ý sự khác biệt.",
    },
  },
  {
    id: "business",
    title: { en: "Run a lemonade stall", vi: "Mở quầy nước chanh" },
    minutes: 5,
    read: {
      en: "Outside the school gate on a hot afternoon, Quan sells glasses of nước chanh from a small cooler. He buys lemons and sugar for about 3,000 dong per glass and sells each glass for 8,000 dong, so each sale leaves 5,000 dong of profit. He keeps a notebook with two columns: money in and money out. At the end of the week he sees that the stall is earning more than it spends, and he uses some of the profit to buy ice and better cups. Business is the study of these choices: what to sell, what it costs, what price to set, and whether the numbers add up. Shop owners, marketers and bankers all read the same two columns. In this taster you will calculate profit, judge when a business is healthy and order the steps of starting a stall.",
      vi: "Ngoài cổng trường vào một buổi chiều nóng, Quân bán những ly nước chanh từ chiếc thùng giữ lạnh nhỏ. Bạn mua chanh và đường hết khoảng 3.000 đồng mỗi ly và bán mỗi ly 8.000 đồng, nên mỗi ly bán ra lời 5.000 đồng. Quân giữ một cuốn sổ có hai cột: tiền vào và tiền ra. Cuối tuần, bạn thấy quầy kiếm được nhiều hơn chi, và dùng một phần lời để mua đá và cốc tốt hơn. Kinh doanh là nghiên cứu những lựa chọn này: bán gì, tốn bao nhiêu, đặt giá nào, và các con số có khớp không.",
    },
    questions: [
      {
        id: "profit",
        kind: "choice",
        prompt: { en: "A glass of nước chanh costs 3,000 dong to make and sells for 8,000 dong. The profit per glass is…", vi: "Một ly nước chanh tốn 3.000 đồng để làm và bán giá 8.000 đồng. Lợi nhuận mỗi ly là…" },
        options: [
          { id: "a", label: { en: "5,000 dong", vi: "5.000 đồng" } },
          { id: "b", label: { en: "3,000 dong", vi: "3.000 đồng" } },
          { id: "c", label: { en: "8,000 dong", vi: "8.000 đồng" } },
          { id: "d", label: { en: "11,000 dong", vi: "11.000 đồng" } },
        ],
        answer: "a",
      },
      {
        id: "healthy",
        kind: "choice",
        prompt: { en: "Which best shows a business is making a profit?", vi: "Điều nào cho thấy rõ nhất một công việc kinh doanh đang có lãi?" },
        options: [
          { id: "a", label: { en: "Money coming in is more than money going out", vi: "Tiền vào nhiều hơn tiền ra" } },
          { id: "b", label: { en: "Lots of customers visit", vi: "Nhiều khách ghé qua" } },
          { id: "c", label: { en: "The stall looks busy", vi: "Quầy trông đông đúc" } },
          { id: "d", label: { en: "Prices are high", vi: "Giá cao" } },
        ],
        answer: "a",
      },
      {
        id: "start",
        kind: "order",
        prompt: { en: "Put the steps to start a small stall in order.", vi: "Sắp xếp các bước mở một quầy hàng nhỏ theo đúng thứ tự." },
        items: [
          { id: "choose", label: { en: "Choose a product to sell", vi: "Chọn một sản phẩm để bán" } },
          { id: "cost", label: { en: "Work out the costs", vi: "Tính các khoản chi phí" } },
          { id: "price", label: { en: "Set a price", vi: "Đặt giá bán" } },
          { id: "sell", label: { en: "Sell and count the money", vi: "Bán hàng và đếm tiền" } },
        ],
        answer: ["choose", "cost", "price", "sell"],
      },
    ],
    tryAtHome: {
      en: "Pick one item your family buys often and work out what it costs to make or buy.",
      vi: "Chọn một món gia đình bạn hay mua và tính xem nó tốn bao nhiêu để làm hoặc mua.",
    },
  },
  {
    id: "languages",
    title: { en: "Say it in two languages", vi: "Nói bằng hai thứ tiếng" },
    minutes: 5,
    read: {
      en: "A tourist stops Linh near the old quarter and asks, 'How do I get to the station?' Linh knows the word 'station' but panics for a second. She takes a breath, points down the street and says, 'Go straight, then turn left at the big blue sign.' The tourist smiles and thanks her. Linh realises that speaking a language is not about knowing every word; it is about getting the meaning across with the words you have. When she meets a word she does not know, she describes the idea another way. Translators, journalists and tour guides all practise this skill every day. In this taster you will choose the clearest reply, find a smart way to learn words and decide what to do when a word is missing.",
      vi: "Một du khách dừng lại gần phố cổ và hỏi: 'Đến nhà ga đi thế nào?' Linh biết từ 'ga' nhưng hơi hoảng trong một giây. Bạn hít một hơi, chỉ xuống cuối phố và nói: 'Đi thẳng, rồi rẽ trái ở biển xanh lớn.' Vị khách mỉm cười và cảm ơn. Linh nhận ra nói một ngôn ngữ không phải là biết mọi từ; mà là truyền đạt được ý bằng những từ mình có. Khi gặp một từ chưa biết, bạn diễn đạt ý theo cách khác. Biên dịch viên, nhà báo và hướng dẫn viên đều rèn kỹ năng này mỗi ngày.",
    },
    questions: [
      {
        id: "directions",
        kind: "choice",
        prompt: { en: "A tourist asks, 'How do I get to the station?' The most helpful reply is…", vi: "Một du khách hỏi: 'Đến nhà ga đi thế nào?' Câu trả lời hữu ích nhất là…" },
        options: [
          { id: "a", label: { en: "Clear directions with simple words", vi: "Chỉ đường rõ ràng bằng từ ngữ đơn giản" } },
          { id: "b", label: { en: "A long story about the city", vi: "Một câu chuyện dài về thành phố" } },
          { id: "c", label: { en: "A shrug", vi: "Một cái nhún vai" } },
          { id: "d", label: { en: "Just the word 'there'", vi: "Chỉ nói từ 'đằng kia'" } },
        ],
        answer: "a",
      },
      {
        id: "words",
        kind: "choice",
        prompt: { en: "Which is the best way to learn new words?", vi: "Cách tốt nhất để học từ mới là gì?" },
        options: [
          { id: "a", label: { en: "Use them in sentences and review them", vi: "Dùng chúng trong câu và ôn lại" } },
          { id: "b", label: { en: "Read the list once", vi: "Đọc danh sách một lần" } },
          { id: "c", label: { en: "Memorise without meaning", vi: "Học thuộc lòng mà không hiểu nghĩa" } },
          { id: "d", label: { en: "Skip words you forget", vi: "Bỏ qua những từ bạn quên" } },
        ],
        answer: "a",
      },
      {
        id: "missing",
        kind: "choice",
        prompt: { en: "When you do not know a word in a conversation, you should…", vi: "Khi không biết một từ trong lúc nói chuyện, bạn nên…" },
        options: [
          { id: "a", label: { en: "describe the idea another way", vi: "diễn đạt ý theo cách khác" } },
          { id: "b", label: { en: "stop talking", vi: "ngừng nói" } },
          { id: "c", label: { en: "make up a word", vi: "bịa ra một từ" } },
          { id: "d", label: { en: "shout", vi: "hét lên" } },
        ],
        answer: "a",
      },
    ],
    tryAtHome: {
      en: "Teach a friend three new words in Vietnamese or English and use each in a sentence.",
      vi: "Dạy một người bạn ba từ mới bằng tiếng Việt hoặc tiếng Anh và đặt mỗi từ vào một câu.",
    },
  },
  {
    id: "environment",
    title: { en: "Sort it right", vi: "Phân loại rác đúng cách" },
    minutes: 5,
    read: {
      en: "After a school picnic by the river, Hoa's class collects their rubbish. Hoa holds up a plastic bottle and a used tissue. 'Both are rubbish,' she says, 'but they are not the same.' A clean plastic bottle can be emptied, rinsed and sent to be melted into new plastic, while a used tissue belongs in the general bin. The class sorts the waste, and Hoa wonders where the bottle goes next. Plastic that reaches the ocean breaks into tiny pieces and can be eaten by fish and birds. Protecting the environment starts with small choices: use less, reuse what you can, and sort the rest. Environmental scientists and city planners think about these choices every day. In this taster you will pick what can be recycled, order the steps of recycling a bottle and explain why plastic harms the sea.",
      vi: "Sau buổi dã ngoại bên sông, lớp của Hoa thu gom rác. Hoa giơ lên một chai nhựa và một tờ giấy ăn đã dùng. 'Cả hai đều là rác,' bạn nói, 'nhưng chúng không giống nhau.' Một chai nhựa sạch có thể được đổ hết, tráng rửa và đưa đi nấu chảy thành nhựa mới, còn tờ giấy ăn đã dùng thì bỏ vào thùng rác thường. Cả lớp phân loại rác, và Hoa tự hỏi chai nhựa sẽ đi đâu tiếp theo. Nhựa ra đến biển sẽ vỡ thành những mảnh li ti và có thể bị cá, chim ăn phải.",
    },
    questions: [
      {
        id: "recycle",
        kind: "choice",
        prompt: { en: "Which item can usually be recycled?", vi: "Đồ vật nào thường có thể tái chế?" },
        options: [
          { id: "a", label: { en: "A clean plastic bottle", vi: "Một chai nhựa sạch" } },
          { id: "b", label: { en: "A used tissue", vi: "Một tờ giấy ăn đã dùng" } },
          { id: "c", label: { en: "A greasy pizza box", vi: "Một hộp pizza dính dầu mỡ" } },
          { id: "d", label: { en: "A broken mirror", vi: "Một chiếc gương vỡ" } },
        ],
        answer: "a",
      },
      {
        id: "steps",
        kind: "order",
        prompt: { en: "Put the steps of recycling a plastic bottle in order.", vi: "Sắp xếp các bước tái chế một chai nhựa theo đúng thứ tự." },
        items: [
          { id: "rinse", label: { en: "Empty and rinse it", vi: "Đổ hết và tráng rửa" } },
          { id: "cap", label: { en: "Remove the cap and label", vi: "Tháo nắp và nhãn" } },
          { id: "bin", label: { en: "Put it in the recycling bin", vi: "Bỏ vào thùng tái chế" } },
          { id: "melt", label: { en: "It is collected and melted into new plastic", vi: "Nó được thu gom và nấu chảy thành nhựa mới" } },
        ],
        answer: ["rinse", "cap", "bin", "melt"],
      },
      {
        id: "ocean",
        kind: "choice",
        prompt: { en: "Why does plastic harm the ocean?", vi: "Vì sao nhựa gây hại cho đại dương?" },
        options: [
          { id: "a", label: { en: "Animals can eat it and it breaks into tiny pieces", vi: "Động vật có thể ăn phải và nó vỡ thành những mảnh li ti" } },
          { id: "b", label: { en: "It is heavy", vi: "Vì nó nặng" } },
          { id: "c", label: { en: "It is expensive", vi: "Vì nó đắt" } },
          { id: "d", label: { en: "It sinks too fast", vi: "Vì nó chìm quá nhanh" } },
        ],
        answer: "a",
      },
    ],
    tryAtHome: {
      en: "For one day, sort your family's rubbish into what can and cannot be recycled.",
      vi: "Trong một ngày, hãy phân loại rác của gia đình thành loại tái chế được và không.",
    },
  },
  {
    id: "psychology",
    title: { en: "Why do we remember?", vi: "Vì sao chúng ta ghi nhớ?" },
    minutes: 5,
    read: {
      en: "Ly can sing every word of a song from a family trip three years ago, but she forgets a list of dates for her history test the same evening. Why? The song is tied to a happy memory and a strong emotion, and her brain holds onto things that feel important. Psychologists study how attention, emotion and memory work together, and how we learn best. One finding surprises many students: testing yourself on a topic helps you remember more than simply reading the page again. Psychology is not only about problems; it is about understanding how people think, feel and remember. In this taster you will explain why some memories stick, choose the better way to study and help a nervous friend reframe their feelings.",
      vi: "Ly hát thuộc từng lời của một bài hát trong chuyến đi gia đình ba năm trước, nhưng lại quên danh sách ngày tháng cho bài kiểm tra lịch sử ngay tối hôm đó. Vì sao? Bài hát gắn với một kỷ niệm vui và một cảm xúc mạnh, và bộ não giữ lại những điều cảm thấy quan trọng. Các nhà tâm lý học nghiên cứu cách chú ý, cảm xúc và trí nhớ phối hợp với nhau, và cách chúng ta học tốt nhất. Một phát hiện khiến nhiều học sinh ngạc nhiên: tự kiểm tra về một chủ đề giúp bạn nhớ nhiều hơn là chỉ đọc lại trang sách.",
    },
    questions: [
      {
        id: "memory",
        kind: "choice",
        prompt: { en: "You remember a song from a happy trip better than a boring list. This shows…", vi: "Bạn nhớ một bài hát từ chuyến đi vui hơn một danh sách nhàm chán. Điều này cho thấy…" },
        options: [
          { id: "a", label: { en: "emotions can make memories stronger", vi: "cảm xúc có thể làm ký ức mạnh hơn" } },
          { id: "b", label: { en: "music is only for fun", vi: "âm nhạc chỉ để giải trí" } },
          { id: "c", label: { en: "lists are useless", vi: "danh sách là vô ích" } },
          { id: "d", label: { en: "trips are always long", vi: "chuyến đi luôn dài" } },
        ],
        answer: "a",
      },
      {
        id: "study",
        kind: "choice",
        prompt: { en: "When you study by testing yourself instead of re-reading, you usually…", vi: "Khi học bằng cách tự kiểm tra thay vì đọc lại, bạn thường…" },
        options: [
          { id: "a", label: { en: "remember more", vi: "nhớ nhiều hơn" } },
          { id: "b", label: { en: "remember less", vi: "nhớ ít hơn" } },
          { id: "c", label: { en: "waste time", vi: "lãng phí thời gian" } },
          { id: "d", label: { en: "forget everything", vi: "quên hết mọi thứ" } },
        ],
        answer: "a",
      },
      {
        id: "nerves",
        kind: "choice",
        prompt: { en: "A friend is nervous before a presentation. A helpful way to think is…", vi: "Một người bạn hồi hộp trước buổi thuyết trình. Một cách nghĩ hữu ích là…" },
        options: [
          { id: "a", label: { en: "nervousness is normal and can boost focus", vi: "hồi hộp là bình thường và có thể giúp tập trung" } },
          { id: "b", label: { en: "they should hide", vi: "bạn ấy nên trốn đi" } },
          { id: "c", label: { en: "they will fail for sure", vi: "bạn ấy chắc chắn sẽ thất bại" } },
          { id: "d", label: { en: "feelings do not matter", vi: "cảm xúc không quan trọng" } },
        ],
        answer: "a",
      },
    ],
    tryAtHome: {
      en: "Next time you study, cover the page and test yourself once before you stop.",
      vi: "Lần tới khi học bài, hãy che trang sách và tự kiểm tra một lần trước khi dừng.",
    },
  },
];

export type TasterResult = {
  score: number;
  total: number;
  results: { id: string; correct: boolean }[];
};

export function checkTaster(
  id: string,
  answers: Record<string, string | string[]>,
): TasterResult {
  const taster = TASTERS.find((taster) => taster.id === id);
  if (!taster) {
    throw new RangeError(`Unknown taster: ${id}`);
  }

  const results = taster.questions.map((question) => {
    const answer = answers[question.id];
    let correct = false;
    if (question.kind === "choice") {
      correct = typeof answer === "string" && answer === question.answer;
    } else {
      correct =
        Array.isArray(answer) &&
        answer.length === question.answer.length &&
        question.answer.every((itemId, index) => answer[index] === itemId);
    }
    return { id: question.id, correct };
  });

  return {
    score: results.filter((result) => result.correct).length,
    total: results.length,
    results,
  };
}
