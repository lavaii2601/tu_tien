import type { ItemDef } from './types.js';

const W = (d: Omit<ItemDef, 'type'>): ItemDef => ({ ...d, type: 'weapon', stack: 1 });
const AR = (d: Omit<ItemDef, 'type'>): ItemDef => ({ ...d, type: 'armor', stack: 1 });
const HD = (d: Omit<ItemDef, 'type'>): ItemDef => ({ ...d, type: 'head', stack: 1 });
const BT = (d: Omit<ItemDef, 'type'>): ItemDef => ({ ...d, type: 'boots', stack: 1 });
const AC = (d: Omit<ItemDef, 'type'>): ItemDef => ({ ...d, type: 'accessory', stack: 1 });
const AF = (d: Omit<ItemDef, 'type'>): ItemDef => ({ ...d, type: 'artifact', stack: 1 });
const PILL = (d: Omit<ItemDef, 'type'>): ItemDef => ({ ...d, type: 'consumable', stack: 99 });
const MAT = (d: Omit<ItemDef, 'type'>): ItemDef => ({ ...d, type: 'material', stack: 99 });
const QI = (d: Omit<ItemDef, 'type' | 'price'>): ItemDef => ({ ...d, type: 'quest', price: 0, stack: 99 });
const BOOK = (d: Omit<ItemDef, 'type'>): ItemDef => ({ ...d, type: 'manual', stack: 1 });

const LIST: ItemDef[] = [
  /* ── Vũ khí ── */
  W({ id: 'gayGo', name: 'Gậy Đào Mộc', rarity: 'pham', price: 2, desc: 'Cành đào già cha để lại. Cầm quen tay hơn mọi binh khí.',
    icon: { shape: 'staff', color: '#9b6b43' }, weapon: { kind: 'truong', element: 'none' }, stats: { atk: 3 } }),
  W({ id: 'kiemSat', name: 'Thiết Kiếm', rarity: 'pham', price: 60, levelReq: 1, desc: 'Kiếm sắt thợ rèn làng Thanh Hà, lưỡi thẳng, cân bằng tốt.',
    icon: { shape: 'sword', color: '#b8c0c8' }, weapon: { kind: 'kiem', element: 'none' }, stats: { atk: 8, critRate: 0.02 } }),
  W({ id: 'daoSat', name: 'Khảm Sơn Đao', rarity: 'pham', price: 60, levelReq: 1, desc: 'Đao nặng bản rộng, chém một nhát đủ đổ cây.',
    icon: { shape: 'saber', color: '#a9a39a' }, weapon: { kind: 'dao', element: 'none' }, stats: { atk: 11 } }),
  W({ id: 'tungMocTruong', name: 'Tùng Mộc Trượng', rarity: 'hoang', price: 130, levelReq: 2, desc: 'Gỗ tùng trăm năm hấp thụ linh khí, dẫn khí êm ái.',
    icon: { shape: 'staff', color: '#7c5a36', color2: '#7fcf8a' }, weapon: { kind: 'truong', element: 'moc' }, stats: { atk: 12, hpRegen: 0.5 } }),
  W({ id: 'hoTrao', name: 'Hổ Trảo Thủ Sáo', rarity: 'hoang', price: 140, levelReq: 2, desc: 'Thủ sáo da hổ gắn móng thép, quyền ra như gió.',
    icon: { shape: 'fist', color: '#c08a3a', color2: '#e8e0d0' }, weapon: { kind: 'quyen', element: 'none' }, stats: { atk: 9, attackSpeed: 0.08 } }),
  W({ id: 'trucPhien', name: 'Trúc Diệp Phiến', rarity: 'hoang', price: 150, levelReq: 2, desc: 'Quạt nan trúc tẩm linh dịch, phẩy ra phong nhận.',
    icon: { shape: 'fan', color: '#7fae6a', color2: '#e8e0c0' }, weapon: { kind: 'phien', element: 'phong' }, stats: { atk: 8, maxMp: 20 } }),
  W({ id: 'thanhVanKiem', name: 'Thanh Vân Kiếm', rarity: 'huyen', price: 600, levelReq: 3, desc: 'Bội kiếm chế thức của đệ tử Thanh Vân, kiếm quang như mây xanh.',
    icon: { shape: 'sword', color: '#cfe3f2', color2: '#4a8fc9' }, weapon: { kind: 'kiem', element: 'kim' }, stats: { atk: 22, critRate: 0.04 } }),
  W({ id: 'langNhaSao', name: 'Lang Nha Quyền Sáo', rarity: 'huyen', price: 520, levelReq: 3, desc: 'Luyện từ răng Lang Vương — mỗi quyền như sói vồ mồi.',
    icon: { shape: 'fist', color: '#8a2a2a', color2: '#efe6d6' }, weapon: { kind: 'quyen', element: 'phong' }, stats: { atk: 20, critRate: 0.06 } }),
  W({ id: 'hacPhongDao', name: 'Hắc Phong Đao', rarity: 'huyen', price: 650, levelReq: 4, desc: 'Đao của Trại chủ Đồ Cương, lưỡi đen quấn hắc phong.',
    icon: { shape: 'saber', color: '#3a3a44', color2: '#9a8ad6' }, weapon: { kind: 'dao', element: 'phong' }, stats: { atk: 26, lifesteal: 0.02 } }),
  W({ id: 'lietHoaPhien', name: 'Liệt Hỏa Phiến', rarity: 'huyen', price: 720, levelReq: 4, desc: 'Quạt lông chu tước giả, mỗi lần phẩy cuốn theo hỏa diễm.',
    icon: { shape: 'fan', color: '#d9542b', color2: '#ffd27a' }, weapon: { kind: 'phien', element: 'hoa' }, stats: { atk: 20, dmgHoa: 0.15 } }),
  W({ id: 'huyetVanTruong', name: 'Huyết Vân Trượng', rarity: 'dia', price: 1500, levelReq: 6, desc: 'Pháp trượng của Mạc Huyền. Huyết khí bên trong vẫn còn ấm.',
    icon: { shape: 'staff', color: '#5a1a22', color2: '#ff4a5a' }, weapon: { kind: 'truong', element: 'none' }, stats: { atk: 36, lifesteal: 0.05, maxHp: 80 } }),
  W({ id: 'tangTienKiem', name: 'Táng Tiên Cổ Kiếm', rarity: 'dia', price: 2200, levelReq: 7, desc: 'Cổ kiếm vô danh canh giữ Thiên Môn suốt vạn năm. Kiếm ý vẫn chưa tan.',
    icon: { shape: 'sword', color: '#e6eef7', color2: '#7ac8ff' }, weapon: { kind: 'kiem', element: 'kim' }, stats: { atk: 45, critRate: 0.06, critDmg: 0.2 } }),

  /* ── Y phục ── */
  AR({ id: 'aoVai', name: 'Áo Vải Thô', rarity: 'pham', price: 3, desc: 'Áo vải mẹ may, đã sờn vai.',
    icon: { shape: 'robe', color: '#8a7f6a' }, stats: { def: 2, maxHp: 10 }, robe: ['#8a7f6a', '#5e5446'] }),
  AR({ id: 'thuBiGiap', name: 'Thú Bì Giáp', rarity: 'pham', price: 70, levelReq: 1, desc: 'Giáp da thú khâu tay, chắc chắn.',
    icon: { shape: 'robe', color: '#7a5a3a' }, stats: { def: 6, maxHp: 30 }, robe: ['#7a5a3a', '#4a3522'] }),
  AR({ id: 'ngoaiMonBao', name: 'Thanh Vân Ngoại Môn Bào', rarity: 'hoang', price: 120, levelReq: 1, desc: 'Đạo bào trắng viền lam của ngoại môn đệ tử.',
    icon: { shape: 'robe', color: '#d8dde0', color2: '#4a7fa8' }, stats: { def: 8, maxHp: 40, maxMp: 20 }, robe: ['#d6dbe0', '#4a7fa8'] }),
  AR({ id: 'noiMonBao', name: 'Thanh Vân Nội Môn Bào', rarity: 'huyen', price: 520, levelReq: 3, desc: 'Tơ băng tằm dệt trận văn tụ linh, chỉ nội môn mới được mặc.',
    icon: { shape: 'robe', color: '#eef2f6', color2: '#2f6fa0' }, stats: { def: 18, maxHp: 90, maxMp: 40, cdr: 0.03 }, robe: ['#eef2f6', '#2f6fa0'] }),
  AR({ id: 'huyenGiap', name: 'Hắc Thiết Huyền Giáp', rarity: 'huyen', price: 680, levelReq: 4, desc: 'Giáp huyền thiết nặng nề nhưng gần như đao thương bất nhập.',
    icon: { shape: 'robe', color: '#3a3d44', color2: '#8a6d3b' }, stats: { def: 24, maxHp: 110, moveSpeed: -0.2 }, robe: ['#3a3d44', '#8a6d3b'] }),
  AR({ id: 'luuVanBao', name: 'Lưu Vân Pháp Bào', rarity: 'dia', price: 1600, levelReq: 6, desc: 'Pháp bào của một tiền bối vô danh, vân mây trên vạt áo vẫn trôi.',
    icon: { shape: 'robe', color: '#2c3e66', color2: '#c9a45c' }, stats: { def: 30, maxHp: 160, maxMp: 80, skillDmg: 0.08 }, robe: ['#2c3e66', '#c9a45c'] }),

  /* ── Đầu ── */
  HD({ id: 'khanVai', name: 'Khăn Vải', rarity: 'pham', price: 15, desc: 'Khăn chít đầu của người làng.', icon: { shape: 'crown', color: '#8a7f6a' }, stats: { def: 1, maxHp: 8 } }),
  HD({ id: 'mocTram', name: 'Mộc Trâm', rarity: 'pham', price: 20, desc: 'Trâm gỗ đàn hương giữ búi tóc, giúp tĩnh tâm.', icon: { shape: 'crown', color: '#a8743a' }, stats: { maxMp: 12 } }),
  HD({ id: 'ngocQuan', name: 'Bạch Ngọc Phát Quan', rarity: 'huyen', price: 480, levelReq: 3, desc: 'Phát quan bạch ngọc, linh khí lưu chuyển quanh trán.',
    icon: { shape: 'crown', color: '#eef2f0', color2: '#7fd1c3' }, stats: { maxMp: 40, mpRegen: 0.6, cdr: 0.03 } }),
  HD({ id: 'tuKimQuan', name: 'Tử Kim Quan', rarity: 'dia', price: 1400, levelReq: 6, desc: 'Quan tử kim khắc phù văn cổ. Đội vào thấy đầu óc minh mẫn lạ thường.',
    icon: { shape: 'crown', color: '#b07ad6', color2: '#e8c872' }, stats: { maxHp: 80, critRate: 0.04, skillDmg: 0.06 } }),

  /* ── Giày ── */
  BT({ id: 'giayCo', name: 'Giày Cỏ', rarity: 'pham', price: 3, desc: 'Đôi giày cỏ tự đan.', icon: { shape: 'boots', color: '#a89a6a' }, stats: { moveSpeed: 0.1 } }),
  BT({ id: 'giayDa', name: 'Giày Da Thú', rarity: 'pham', price: 45, levelReq: 1, desc: 'Giày da thuộc, êm chân đường núi.', icon: { shape: 'boots', color: '#7a5a3a' }, stats: { def: 2, moveSpeed: 0.2 } }),
  BT({ id: 'truyPhongHai', name: 'Truy Phong Hài', rarity: 'huyen', price: 520, levelReq: 3, desc: 'Khắc trận phong hành dưới đế — nhẹ như không.',
    icon: { shape: 'boots', color: '#9fe0c9', color2: '#3a6a5a' }, stats: { moveSpeed: 0.5, dodgeCdr: 0.15 } }),
  BT({ id: 'dapVanHai', name: 'Đạp Vân Hài', rarity: 'dia', price: 1300, levelReq: 6, desc: 'Truyền thuyết nói chủ nhân cũ từng đạp mây mà đi.',
    icon: { shape: 'boots', color: '#dfe8f7', color2: '#c9a45c' }, stats: { moveSpeed: 0.6, def: 10, dodgeCdr: 0.2 } }),

  /* ── Trang sức ── */
  AC({ id: 'thanhNgocBoi', name: 'Thanh Ngọc Bội', rarity: 'hoang', price: 120, levelReq: 1, desc: 'Ngọc bội xanh mát, giúp linh lực lưu thông.',
    icon: { shape: 'pendant', color: '#5fb3a1' }, stats: { maxMp: 30, mpRegen: 0.5 } }),
  AC({ id: 'huyetLangNha', name: 'Huyết Lang Nha', rarity: 'huyen', price: 450, levelReq: 3, desc: 'Nanh Huyết Nhãn Lang Vương xỏ dây. Sát khí còn vương.',
    icon: { shape: 'fang', color: '#efe6d6', color2: '#c0303a' }, stats: { critRate: 0.06, atk: 6 } }),
  AC({ id: 'hoTamPhu', name: 'Hộ Tâm Phù', rarity: 'huyen', price: 480, levelReq: 3, desc: 'Phù lục hộ thân do Thiên Cơ Các chế tác.',
    icon: { shape: 'scroll', color: '#e8c872', color2: '#b33a2b' }, stats: { def: 10, dmgReduce: 0.04 } }),
  AC({ id: 'bangTamNgoc', name: 'Băng Tâm Ngọc', rarity: 'huyen', price: 520, levelReq: 4, desc: 'Ngọc kết từ hàn khí của Băng Tinh Hồ.',
    icon: { shape: 'pendant', color: '#bfeaff', color2: '#5aa9e6' }, stats: { dmgBang: 0.15, statusPower: 0.15 } }),

  /* ── Pháp bảo (phím R) ── */
  AF({ id: 'thanhDongKinh', name: 'Thanh Đồng Cổ Kính', rarity: 'hoang', price: 220, levelReq: 1, desc: 'Gương đồng cổ — kích hoạt tạo hộ thuẫn và phản lại pháp đạn.',
    icon: { shape: 'mirror', color: '#b08a4a', color2: '#d9e6ff' }, artifactSkill: 'art_kinh', stats: { def: 4 } }),
  AF({ id: 'phuocYeuThang', name: 'Phược Yêu Thằng', rarity: 'huyen', price: 420, levelReq: 2, desc: 'Dây trói yêu của Hồ tộc — ném ra trói chặt mọi kẻ trên đường.',
    icon: { shape: 'rope', color: '#d9b45a', color2: '#7fcf6a' }, artifactSkill: 'art_thang' }),
  AF({ id: 'kimLinhChung', name: 'Kim Linh Chung', rarity: 'huyen', price: 560, levelReq: 3, desc: 'Chuông vàng Thanh Vân — tiếng chuông chấn văng kẻ địch.',
    icon: { shape: 'bell', color: '#e8c872', color2: '#fff2c0' }, artifactSkill: 'art_chung', stats: { def: 8 } }),
  AF({ id: 'xichHoaHoLo', name: 'Xích Hỏa Hồ Lô', rarity: 'huyen', price: 640, levelReq: 3, desc: 'Hồ lô chứa địa hỏa — phun lửa thiêu rụi phía trước.',
    icon: { shape: 'gourd', color: '#c0402a', color2: '#ffb04a' }, artifactSkill: 'art_holo', stats: { atk: 6 } }),
  AF({ id: 'tranMaThap', name: 'Trấn Ma Tháp', rarity: 'dia', price: 1500, levelReq: 5, desc: 'Bảo tháp bảy tầng trấn áp tà ma, đặc biệt hiệu quả với quỷ vật.',
    icon: { shape: 'pagoda', color: '#c9a45c', color2: '#7fd1c3' }, artifactSkill: 'art_thap', stats: { maxHp: 60 } }),

  /* ── Đan dược ── */
  PILL({ id: 'hoiKhiDan', name: 'Hồi Khí Đan', rarity: 'pham', price: 15, desc: 'Hồi 35% khí huyết.', icon: { shape: 'pill', color: '#d0453b' }, use: { heal: 0.35, combat: true } }),
  PILL({ id: 'hoiLinhDan', name: 'Hồi Linh Đan', rarity: 'pham', price: 15, desc: 'Hồi 40% linh lực.', icon: { shape: 'pill', color: '#5aa9e6' }, use: { mana: 0.4, combat: true } }),
  PILL({ id: 'daiHoanDan', name: 'Đại Hoàn Đan', rarity: 'huyen', price: 90, desc: 'Hồi 60% khí huyết và hồi xuân 8 giây.', icon: { shape: 'pill', color: '#e8c872', color2: '#d0453b' },
    use: { heal: 0.6, buff: { status: 'regen', duration: 8, power: 0.02 }, combat: true } }),
  PILL({ id: 'giaiDocDan', name: 'Giải Độc Đan', rarity: 'pham', price: 20, desc: 'Giải độc, miễn nhiễm độc 30 giây.', icon: { shape: 'pill', color: '#8fd14f' },
    use: { cure: true, buff: { status: 'poisonImmune', duration: 30 }, combat: true } }),
  PILL({ id: 'tuKhiDan', name: 'Tụ Khí Đan', rarity: 'hoang', price: 60, desc: 'Luyện hóa tăng 60 tu vi.', icon: { shape: 'pill', color: '#7fd1c3' }, use: { tuVi: 60 } }),
  PILL({ id: 'tinhNguyenDan', name: 'Tinh Nguyên Đan', rarity: 'huyen', price: 260, desc: 'Luyện hóa tăng 250 tu vi.', icon: { shape: 'pill', color: '#b38cff', color2: '#fff' }, use: { tuVi: 250 } }),
  PILL({ id: 'hoMachDan', name: 'Hộ Mạch Đan', rarity: 'hoang', price: 80, desc: 'Tự động dùng khi đột phá tiểu cảnh giới: +8% tỉ lệ, thất bại không mất tu vi.',
    icon: { shape: 'pill', color: '#e6b85c' } }),
  PILL({ id: 'thanhTamDan', name: 'Thanh Tâm Đan', rarity: 'huyen', price: 150, desc: 'Giữ tâm thanh tịnh — Tâm Ma trong Thiên Kiếp suy yếu 30%. Tự động dùng.',
    icon: { shape: 'pill', color: '#dfeff7', color2: '#7fd1c3' } }),
  PILL({ id: 'trucCoDan', name: 'Trúc Cơ Đan', rarity: 'dia', price: 1200, desc: 'Linh đan trúc cơ. Bắt buộc khi đột phá Trúc Cơ, chỉ tiêu hao khi vượt kiếp thành công.',
    icon: { shape: 'pill', color: '#ffd86a', color2: '#ff9a3a' } }),
  PILL({ id: 'ngoDaoQua', name: 'Ngộ Đạo Quả', rarity: 'dia', price: 500, desc: 'Ăn vào như được đại năng chỉ điểm: +1 Điểm Ngộ Đạo.', icon: { shape: 'herb', color: '#e8c872', color2: '#7fcf6a' }, use: { insight: 1 } }),
  PILL({ id: 'yeuDan', name: 'Yêu Đan', rarity: 'hoang', price: 25, desc: 'Nội đan yêu thú, luyện hóa tăng 35 tu vi.', icon: { shape: 'core', color: '#c08a3a', color2: '#ffd27a' }, use: { tuVi: 35 } }),
  PILL({ id: 'hoYeuDan', name: 'Bạch Hồ Yêu Đan', rarity: 'huyen', price: 300, desc: 'Nội đan của bạch hồ đã khai linh trí. Luyện hóa tăng 220 tu vi… và một chút Ma khí.',
    icon: { shape: 'core', color: '#eef6ff', color2: '#b38cff' }, use: { tuVi: 220, actions: [{ type: 'daoTam', axis: 'maKhi', delta: 3 }] } }),

  /* ── Nguyên liệu ── */
  MAT({ id: 'linhThao', name: 'Linh Thảo', rarity: 'pham', price: 6, desc: 'Cỏ thấm linh khí, dùng luyện đan cấp thấp.', icon: { shape: 'herb', color: '#6fbf73' } }),
  MAT({ id: 'thanhTamThao', name: 'Thanh Tâm Thảo', rarity: 'hoang', price: 18, desc: 'Hương thơm mát, giúp tâm thần yên tĩnh.', icon: { shape: 'herb', color: '#9fe0c9', color2: '#e8f7ff' } }),
  MAT({ id: 'huyetSam', name: 'Huyết Sâm', rarity: 'huyen', price: 80, desc: 'Nhân sâm đỏ như máu, mọc nơi âm khí và linh khí giao hòa.', icon: { shape: 'herb', color: '#c0303a', color2: '#ffd27a' } }),
  MAT({ id: 'thietQuang', name: 'Thiết Khoáng', rarity: 'pham', price: 8, desc: 'Quặng sắt thô.', icon: { shape: 'ore', color: '#8a8f96' } }),
  MAT({ id: 'huyenThiet', name: 'Huyền Thiết', rarity: 'hoang', price: 30, desc: 'Sắt đen nặng gấp ba sắt thường, ngậm linh khí.', icon: { shape: 'ore', color: '#3a3d48', color2: '#8a9aff' } }),
  MAT({ id: 'langBi', name: 'Lang Bì', rarity: 'pham', price: 6, desc: 'Da sói.', icon: { shape: 'pelt', color: '#7d7468' } }),
  MAT({ id: 'langNha', name: 'Lang Nha', rarity: 'pham', price: 8, desc: 'Răng sói sắc nhọn.', icon: { shape: 'fang', color: '#efe6d6' } }),
  MAT({ id: 'truNha', name: 'Trư Nha', rarity: 'pham', price: 9, desc: 'Nanh lợn rừng da sắt.', icon: { shape: 'fang', color: '#e8d8b8', color2: '#8a6a45' } }),
  MAT({ id: 'phongCham', name: 'Phong Châm', rarity: 'pham', price: 7, desc: 'Ngòi độc ong núi.', icon: { shape: 'fang', color: '#d9a53a', color2: '#2a2420' } }),
  MAT({ id: 'xaDam', name: 'Xà Đảm', rarity: 'hoang', price: 20, desc: 'Mật rắn xanh, vị thuốc quý.', icon: { shape: 'core', color: '#3f8a5a' } }),
  MAT({ id: 'docNang', name: 'Độc Nang', rarity: 'pham', price: 10, desc: 'Túi độc — cẩn thận khi cầm.', icon: { shape: 'core', color: '#8fd14f', color2: '#3a2a4a' } }),
  MAT({ id: 'bienBucDuc', name: 'Biên Bức Dực', rarity: 'pham', price: 6, desc: 'Cánh dơi máu.', icon: { shape: 'pelt', color: '#3a1f2a', color2: '#7a2a3a' } }),
  MAT({ id: 'thuTam', name: 'Thụ Tâm', rarity: 'hoang', price: 25, desc: 'Lõi gỗ của thụ tinh, còn đập như tim.', icon: { shape: 'core', color: '#7a5a3a', color2: '#b6ff6a' } }),
  MAT({ id: 'amHonTinh', name: 'Âm Hồn Tinh', rarity: 'hoang', price: 30, desc: 'Tinh thể kết từ oán khí.', icon: { shape: 'ore', color: '#9fb6c9', color2: '#4a5a7a' } }),
  MAT({ id: 'khoiLoiHach', name: 'Khôi Lỗi Hạch', rarity: 'huyen', price: 60, desc: 'Lõi trận văn điều khiển khôi lỗi cổ.', icon: { shape: 'core', color: '#7ae0ff', color2: '#8a6a45' } }),
  MAT({ id: 'kiemTinhThach', name: 'Kiếm Tinh Thạch', rarity: 'huyen', price: 70, desc: 'Đá kết tinh từ kiếm ý vạn năm.', icon: { shape: 'ore', color: '#cfe3f2', color2: '#7ac8ff' } }),
  MAT({ id: 'hoaLinhTinh', name: 'Hỏa Linh Tinh', rarity: 'huyen', price: 50, desc: 'Tinh hạch hỏa linh, ấm nóng trong tay.', icon: { shape: 'ore', color: '#ff8a3a', color2: '#ffd27a' } }),
  MAT({ id: 'bangPhach', name: 'Băng Phách', rarity: 'huyen', price: 60, desc: 'Phách băng của Băng Tinh Hồ.', icon: { shape: 'ore', color: '#bfeaff', color2: '#ffffff' } }),

  /* ── Vật phẩm nhiệm vụ ── */
  QI({ id: 'thienThu', name: 'Vô Tự Thiên Thư', rarity: 'thien', stack: 1, desc: 'Cuốn sách không chữ. Mỗi khi ngươi hiểu thêm về thế giới, trang sách lại hiện thêm một dòng.',
    icon: { shape: 'book', color: '#efe6d0', color2: '#c9a45c', glyph: '書' } }),
  QI({ id: 'thanhVanLenh', name: 'Thanh Vân Lệnh Bài', rarity: 'hoang', stack: 1, desc: 'Lệnh bài thân phận đệ tử Thanh Vân Tông.', icon: { shape: 'token', color: '#cfe3f2', color2: '#4a7fa8', glyph: '雲' } }),
  QI({ id: 'thuHanPhong', name: 'Thư Tay Của Hàn Phong', rarity: 'pham', desc: '"…Mạc chấp sự giao nhiệm vụ Hắc Phong Sơn, nói xong việc sẽ được vào nội môn…"', icon: { shape: 'letter', color: '#e8dcc0' } }),
  QI({ id: 'lenhBaiMau', name: 'Lệnh Bài Nhuốm Máu', rarity: 'pham', desc: 'Lệnh bài ngoại môn khắc tên "Hàn Phong". Vết máu đã khô.', icon: { shape: 'token', color: '#8a8f96', color2: '#8a2a2a', glyph: '韓' } }),
  QI({ id: 'matThu', name: 'Mật Thư Hắc Phong', rarity: 'hoang', desc: 'Thư viết bằng mật ngữ, đóng ấn một đóa huyết liên.', icon: { shape: 'letter', color: '#d8cba8', color2: '#a3122a' } }),
  QI({ id: 'soSach', name: 'Sổ Sách Dược Phòng', rarity: 'pham', desc: 'Sổ ghi chép mua bán của Dược Phòng Vọng Nguyệt.', icon: { shape: 'book', color: '#8a6a45', color2: '#e8dcc0' } }),
  QI({ id: 'danHonHuong', name: 'Dẫn Hồn Hương', rarity: 'huyen', desc: 'Nén hương màu tro. Ngửi lâu thấy hồn như bị kéo ra khỏi xác.', icon: { shape: 'incense', color: '#7a7a80', color2: '#c0303a' } }),
  QI({ id: 'thuLangSuong', name: 'Thư Của Lăng Sương', rarity: 'pham', desc: 'Phong thư dán sáp, gửi Tô Dược Sư ở Vọng Nguyệt Thành.', icon: { shape: 'letter', color: '#eef2f6', color2: '#4a7fa8' } }),
  QI({ id: 'tanQuyen', name: 'Tàn Quyển', rarity: 'hoang', desc: 'Trang sách cổ bị xé rời, chữ viết theo lối triện thời thượng cổ.', icon: { shape: 'scroll', color: '#d8cba8', color2: '#6a5a3a' } }),
  QI({ id: 'diVat', name: 'Di Vật Tiền Nhân', rarity: 'huyen', desc: 'Mảnh ngọc phù khắc một chữ "門".', icon: { shape: 'relic', color: '#7fd1c3', color2: '#c9a45c', glyph: '門' } }),
  QI({ id: 'hangLau', name: 'Kiện Hàng Lậu', rarity: 'pham', desc: 'Kiện hàng bọc vải đen, nặng trịch. Đừng hỏi bên trong là gì.', icon: { shape: 'crate', color: '#3a3330', color2: '#8a6a45' } }),
  QI({ id: 'tuiTien', name: 'Túi Tiền Thêu Hoa', rarity: 'pham', desc: 'Túi tiền của ngươi… đang nằm trong tay người khác.', icon: { shape: 'purse', color: '#b33a2b', color2: '#e8c872' } }),
  QI({ id: 'thuongHang', name: 'Hàng Thương Đội', rarity: 'pham', desc: 'Kiện hàng đóng dấu Triệu thị thương hội.', icon: { shape: 'crate', color: '#8a6a45', color2: '#c9a45c' } }),

  /* ── Bí tịch công pháp ── */
  BOOK({ id: 'bk_thanhVan', name: 'Bí Tịch: Thanh Vân Kiếm Quyết', rarity: 'huyen', price: 400, desc: 'Dùng để lĩnh ngộ Thanh Vân Kiếm Quyết.', manual: 'thanhVanKiemQuyet', icon: { shape: 'book', color: '#cfe3f2', color2: '#4a7fa8', glyph: '劍' } }),
  BOOK({ id: 'bk_kimCuong', name: 'Bí Tịch: Kim Cương Bất Hoại Thể', rarity: 'huyen', price: 400, desc: 'Dùng để lĩnh ngộ Kim Cương Bất Hoại Thể.', manual: 'kimCuongThe', icon: { shape: 'book', color: '#e8c872', color2: '#8a6a3a', glyph: '剛' } }),
  BOOK({ id: 'bk_lietHoa', name: 'Bí Tịch: Liệt Hỏa Quyết', rarity: 'huyen', price: 400, desc: 'Dùng để lĩnh ngộ Liệt Hỏa Quyết.', manual: 'lietHoaQuyet', icon: { shape: 'book', color: '#ef6b3a', color2: '#5a1a12', glyph: '火' } }),
  BOOK({ id: 'bk_huyenBang', name: 'Bí Tịch: Huyền Băng Quyết', rarity: 'huyen', price: 400, desc: 'Dùng để lĩnh ngộ Huyền Băng Quyết.', manual: 'huyenBangQuyet', icon: { shape: 'book', color: '#a8e6ff', color2: '#2a4a6a', glyph: '冰' } }),
  BOOK({ id: 'bk_loiDinh', name: 'Bí Tịch: Lôi Đình Quyết', rarity: 'dia', price: 1100, desc: 'Dùng để lĩnh ngộ Lôi Đình Quyết.', manual: 'loiDinhQuyet', icon: { shape: 'book', color: '#b38cff', color2: '#2a1a4a', glyph: '雷' } }),
  BOOK({ id: 'bk_thanhMoc', name: 'Bí Tịch: Thanh Mộc Trường Sinh Quyết', rarity: 'huyen', price: 450, desc: 'Dùng để lĩnh ngộ Thanh Mộc Trường Sinh Quyết.', manual: 'thanhMocQuyet', icon: { shape: 'book', color: '#6fbf73', color2: '#2a4a2a', glyph: '木' } }),
  BOOK({ id: 'bk_huyetSat', name: 'Bí Tịch: Huyết Sát Ma Công', rarity: 'dia', price: 900, desc: 'Ma công. Học rồi sẽ không thể quay đầu hoàn toàn.', manual: 'huyetSatMaCong', icon: { shape: 'book', color: '#5a1a22', color2: '#ff4a5a', glyph: '血' } }),
];

export const ITEMS: Record<string, ItemDef> = Object.fromEntries(LIST.map((i) => [i.id, i]));

export function getItem(id: string): ItemDef {
  const it = ITEMS[id];
  if (!it) throw new Error(`Unknown item ${id}`);
  return it;
}

export const RARITY_INFO = {
  pham: { name: 'Phàm phẩm', color: '#c9c1ae' },
  hoang: { name: 'Hoàng phẩm', color: '#8fcf8a' },
  huyen: { name: 'Huyền phẩm', color: '#6fb6ff' },
  dia: { name: 'Địa phẩm', color: '#c08aff' },
  thien: { name: 'Thiên phẩm', color: '#ffcf5a' },
} as const;

export function isEquipment(def: ItemDef): boolean {
  return ['weapon', 'armor', 'head', 'boots', 'accessory', 'artifact'].includes(def.type);
}
