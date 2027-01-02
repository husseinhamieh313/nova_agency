// Whoever knows JWT_SECRET can sign in as the admin without a password. The
// example this repository used to publish is shorter than 32 characters, so the
// length check rejects it too.
const MIN_LENGTH = 32;

if ((process.env.JWT_SECRET || '').length < MIN_LENGTH) {
  console.error('❌ JWT_SECRET in backend/.env is missing, too short or the old public one.');
  console.error('Make a new one with this command, then put it in backend/.env as JWT_SECRET=...');
  console.error('  node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))"');
  process.exit(1);
}
