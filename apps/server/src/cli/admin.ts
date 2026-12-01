/**
 * Grant / revoke the admin role. Works with PostgreSQL (DATABASE_URL) or the local file store.
 *   npm run admin -w @tmvd/server -- grant <username>
 *   npm run admin -w @tmvd/server -- revoke <username>
 *   npm run admin -w @tmvd/server -- list
 * In the production image: node apps/server/dist/cli/admin.js grant <username>
 */
import { createStorage } from '../storage/create-storage.js';

const [cmd, username] = process.argv.slice(2);
const usage = 'Cách dùng: admin grant <tên> | admin revoke <tên> | admin list';

let storage;
try {
  storage = await createStorage();
} catch (err) {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
}
let code = 0;
try {
  if (cmd === 'list') {
    const page = await storage.listAccounts({ page: 1, pageSize: 100_000 });
    const admins = page.items.filter((a) => a.role === 'admin');
    console.log(admins.length ? admins.map((a) => `- ${a.username}`).join('\n') : '(chưa có quản trị viên)');
  } else if ((cmd === 'grant' || cmd === 'revoke') && username) {
    const acc = await storage.findAccountByUsername(username);
    if (!acc) {
      console.error(`Không có tài khoản "${username}". Hãy đăng ký trong game trước.`);
      code = 1;
    } else {
      await storage.setRole(acc.id, cmd === 'grant' ? 'admin' : 'player');
      console.log(cmd === 'grant' ? `Đã cấp quyền quản trị cho ${acc.username}.` : `Đã thu hồi quyền quản trị của ${acc.username}.`);
    }
  } else {
    console.error(usage);
    code = 1;
  }
} finally {
  await storage.close();
}
process.exit(code);
