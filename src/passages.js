/* Lịch Việt - 8 đoạn đọc có sẵn cho mục "Đọc" của tab Pinyin.
 * zh: chữ Hán; py: pinyin có dấu, cách nhau bằng dấu cách, khớp từng chữ Hán (không tính dấu câu);
 * vi: nghĩa tiếng Việt. Pinyin ghi theo từ điển (chưa đổi biến điệu), âm nhẹ không ghi dấu. */
(function (global) {
  'use strict';
  global.PinyinPassages = [
    {
      id: 'p1', title: 'Chào hỏi', topic: '👋',
      lines: [
        { zh: '你好！', py: 'nǐ hǎo', vi: 'Xin chào!' },
        { zh: '早上好！', py: 'zǎo shang hǎo', vi: 'Chào buổi sáng!' },
        { zh: '你好吗？', py: 'nǐ hǎo ma', vi: 'Bạn khỏe không?' },
        { zh: '我很好，谢谢。', py: 'wǒ hěn hǎo xiè xie', vi: 'Tôi rất khỏe, cảm ơn.' },
        { zh: '你呢？', py: 'nǐ ne', vi: 'Còn bạn?' },
        { zh: '再见！', py: 'zài jiàn', vi: 'Tạm biệt!' }
      ],
      vocab: [['你好', 'nǐ hǎo', 'xin chào'], ['谢谢', 'xiè xie', 'cảm ơn'], ['再见', 'zài jiàn', 'tạm biệt'], ['早上', 'zǎo shang', 'buổi sáng'], ['很', 'hěn', 'rất']]
    },
    {
      id: 'p2', title: 'Giới thiệu bản thân', topic: '🙋',
      lines: [
        { zh: '我叫小明。', py: 'wǒ jiào xiǎo míng', vi: 'Tôi tên là Tiểu Minh.' },
        { zh: '我是越南人。', py: 'wǒ shì yuè nán rén', vi: 'Tôi là người Việt Nam.' },
        { zh: '我今年二十五岁。', py: 'wǒ jīn nián èr shí wǔ suì', vi: 'Năm nay tôi 25 tuổi.' },
        { zh: '我住在胡志明市。', py: 'wǒ zhù zài hú zhì míng shì', vi: 'Tôi sống ở thành phố Hồ Chí Minh.' },
        { zh: '我在学习中文。', py: 'wǒ zài xué xí zhōng wén', vi: 'Tôi đang học tiếng Trung.' },
        { zh: '很高兴认识你。', py: 'hěn gāo xìng rèn shi nǐ', vi: 'Rất vui được quen bạn.' }
      ],
      vocab: [['我', 'wǒ', 'tôi'], ['叫', 'jiào', 'tên là, gọi'], ['是', 'shì', 'là'], ['越南', 'yuè nán', 'Việt Nam'], ['住', 'zhù', 'sống, ở'], ['学习', 'xué xí', 'học tập'], ['认识', 'rèn shi', 'quen biết']]
    },
    {
      id: 'p3', title: 'Gia đình', topic: '👪',
      lines: [
        { zh: '这是我的家。', py: 'zhè shì wǒ de jiā', vi: 'Đây là nhà của tôi.' },
        { zh: '我家有五口人。', py: 'wǒ jiā yǒu wǔ kǒu rén', vi: 'Nhà tôi có năm người.' },
        { zh: '爸爸、妈妈、哥哥、姐姐和我。', py: 'bà ba mā ma gē ge jiě jie hé wǒ', vi: 'Bố, mẹ, anh trai, chị gái và tôi.' },
        { zh: '爸爸是老师。', py: 'bà ba shì lǎo shī', vi: 'Bố là giáo viên.' },
        { zh: '妈妈很喜欢做饭。', py: 'mā ma hěn xǐ huan zuò fàn', vi: 'Mẹ rất thích nấu cơm.' },
        { zh: '我爱我的家人。', py: 'wǒ ài wǒ de jiā rén', vi: 'Tôi yêu gia đình tôi.' }
      ],
      vocab: [['家', 'jiā', 'nhà, gia đình'], ['爸爸', 'bà ba', 'bố'], ['妈妈', 'mā ma', 'mẹ'], ['哥哥', 'gē ge', 'anh trai'], ['姐姐', 'jiě jie', 'chị gái'], ['喜欢', 'xǐ huan', 'thích'], ['爱', 'ài', 'yêu']]
    },
    {
      id: 'p4', title: 'Số đếm và tuổi', topic: '🔢',
      lines: [
        { zh: '一、二、三、四、五。', py: 'yī èr sān sì wǔ', vi: 'Một, hai, ba, bốn, năm.' },
        { zh: '六、七、八、九、十。', py: 'liù qī bā jiǔ shí', vi: 'Sáu, bảy, tám, chín, mười.' },
        { zh: '你今年多大？', py: 'nǐ jīn nián duō dà', vi: 'Năm nay bạn bao nhiêu tuổi?' },
        { zh: '我今年二十岁。', py: 'wǒ jīn nián èr shí suì', vi: 'Năm nay tôi 20 tuổi.' },
        { zh: '这个多少钱？', py: 'zhè ge duō shao qián', vi: 'Cái này bao nhiêu tiền?' },
        { zh: '一共一百块。', py: 'yī gòng yī bǎi kuài', vi: 'Tổng cộng một trăm đồng.' }
      ],
      vocab: [['一', 'yī', 'một'], ['二', 'èr', 'hai'], ['三', 'sān', 'ba'], ['十', 'shí', 'mười'], ['百', 'bǎi', 'trăm'], ['岁', 'suì', 'tuổi'], ['多少', 'duō shao', 'bao nhiêu']]
    },
    {
      id: 'p5', title: 'Ăn uống', topic: '🍚',
      lines: [
        { zh: '你想吃什么？', py: 'nǐ xiǎng chī shén me', vi: 'Bạn muốn ăn gì?' },
        { zh: '我想吃米饭和鸡蛋。', py: 'wǒ xiǎng chī mǐ fàn hé jī dàn', vi: 'Tôi muốn ăn cơm và trứng gà.' },
        { zh: '我要一杯水。', py: 'wǒ yào yī bēi shuǐ', vi: 'Tôi muốn một cốc nước.' },
        { zh: '你喝茶还是喝咖啡？', py: 'nǐ hē chá hái shi hē kā fēi', vi: 'Bạn uống trà hay uống cà phê?' },
        { zh: '这个菜很好吃。', py: 'zhè ge cài hěn hǎo chī', vi: 'Món này rất ngon.' },
        { zh: '我吃饱了。', py: 'wǒ chī bǎo le', vi: 'Tôi ăn no rồi.' }
      ],
      vocab: [['吃', 'chī', 'ăn'], ['喝', 'hē', 'uống'], ['米饭', 'mǐ fàn', 'cơm'], ['水', 'shuǐ', 'nước'], ['茶', 'chá', 'trà'], ['咖啡', 'kā fēi', 'cà phê'], ['好吃', 'hǎo chī', 'ngon']]
    },
    {
      id: 'p6', title: 'Mua sắm', topic: '🛍️',
      lines: [
        { zh: '请问，这个多少钱？', py: 'qǐng wèn zhè ge duō shao qián', vi: 'Xin hỏi, cái này bao nhiêu tiền?' },
        { zh: '太贵了，便宜一点吧。', py: 'tài guì le pián yi yī diǎn ba', vi: 'Đắt quá, rẻ hơn chút đi.' },
        { zh: '有没有大一点的？', py: 'yǒu méi yǒu dà yī diǎn de', vi: 'Có cái nào to hơn một chút không?' },
        { zh: '我要这个。', py: 'wǒ yào zhè ge', vi: 'Tôi lấy cái này.' },
        { zh: '可以用手机付钱吗？', py: 'kě yǐ yòng shǒu jī fù qián ma', vi: 'Có thể trả tiền bằng điện thoại không?' },
        { zh: '谢谢，再见。', py: 'xiè xie zài jiàn', vi: 'Cảm ơn, tạm biệt.' }
      ],
      vocab: [['请问', 'qǐng wèn', 'xin hỏi'], ['钱', 'qián', 'tiền'], ['贵', 'guì', 'đắt'], ['便宜', 'pián yi', 'rẻ'], ['手机', 'shǒu jī', 'điện thoại'], ['可以', 'kě yǐ', 'có thể']]
    },
    {
      id: 'p7', title: 'Hỏi đường', topic: '🧭',
      lines: [
        { zh: '请问，火车站在哪里？', py: 'qǐng wèn huǒ chē zhàn zài nǎ lǐ', vi: 'Xin hỏi, ga tàu hỏa ở đâu?' },
        { zh: '一直走，然后往左拐。', py: 'yī zhí zǒu rán hòu wǎng zuǒ guǎi', vi: 'Đi thẳng, sau đó rẽ trái.' },
        { zh: '前面有一个银行。', py: 'qián mian yǒu yī gè yín háng', vi: 'Phía trước có một ngân hàng.' },
        { zh: '离这里很近。', py: 'lí zhè lǐ hěn jìn', vi: 'Cách đây rất gần.' },
        { zh: '谢谢你。', py: 'xiè xie nǐ', vi: 'Cảm ơn bạn.' },
        { zh: '不客气。', py: 'bù kè qi', vi: 'Không có gì.' }
      ],
      vocab: [['哪里', 'nǎ lǐ', 'ở đâu'], ['火车站', 'huǒ chē zhàn', 'ga tàu hỏa'], ['一直', 'yī zhí', 'thẳng'], ['左', 'zuǒ', 'trái'], ['前面', 'qián mian', 'phía trước'], ['近', 'jìn', 'gần']]
    },
    {
      id: 'p8', title: 'Thời gian', topic: '⏰',
      lines: [
        { zh: '现在几点？', py: 'xiàn zài jǐ diǎn', vi: 'Bây giờ mấy giờ?' },
        { zh: '现在八点半。', py: 'xiàn zài bā diǎn bàn', vi: 'Bây giờ là tám giờ rưỡi.' },
        { zh: '今天星期几？', py: 'jīn tiān xīng qī jǐ', vi: 'Hôm nay thứ mấy?' },
        { zh: '今天星期五。', py: 'jīn tiān xīng qī wǔ', vi: 'Hôm nay thứ Sáu.' },
        { zh: '明天我有时间。', py: 'míng tiān wǒ yǒu shí jiān', vi: 'Ngày mai tôi có thời gian.' },
        { zh: '我们明天见。', py: 'wǒ men míng tiān jiàn', vi: 'Ngày mai chúng ta gặp nhau.' }
      ],
      vocab: [['现在', 'xiàn zài', 'bây giờ'], ['点', 'diǎn', 'giờ'], ['半', 'bàn', 'rưỡi'], ['今天', 'jīn tiān', 'hôm nay'], ['明天', 'míng tiān', 'ngày mai'], ['星期', 'xīng qī', 'thứ, tuần']]
    }
  ];
})(window);
