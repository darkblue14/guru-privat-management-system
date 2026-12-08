const readline = require('readline');
const bcrypt = require('bcryptjs');
const prisma = require('../src/config/prisma');

function ask(question) {
  const prompt = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => prompt.question(question, (answer) => {
    prompt.close();
    resolve(answer.trim());
  }));
}

function askHidden(question) {
  return new Promise((resolve, reject) => {
    const input = process.stdin;
    if (!input.isTTY || typeof input.setRawMode !== 'function') {
      reject(new Error('Jalankan perintah ini langsung dari terminal interaktif.'));
      return;
    }

    let value = '';
    const cleanup = () => {
      input.removeListener('data', onData);
      input.setRawMode(false);
      input.pause();
      process.stdout.write('\n');
    };
    const onData = (key) => {
      if (key === '\u0003') {
        cleanup();
        reject(new Error('Pembuatan akun dibatalkan.'));
      } else if (key === '\r' || key === '\n') {
        cleanup();
        resolve(value);
      } else if (key === '\u007f' || key === '\b') {
        value = value.slice(0, -1);
      } else if (key >= ' ') {
        value += key;
      }
    };

    process.stdout.write(question);
    input.setEncoding('utf8');
    input.setRawMode(true);
    input.resume();
    input.on('data', onData);
  });
}

async function main() {
  const name = await ask('Nama admin: ');
  const email = (await ask('Email admin: ')).toLowerCase();
  if (!name || name.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 255) {
    throw new Error('Nama atau format email tidak valid.');
  }

  const password = await askHidden('Password (minimal 12 karakter, input tersembunyi): ');
  if (password.length < 12 || Buffer.byteLength(password) > 72) {
    throw new Error('Password harus minimal 12 karakter dan maksimal 72 byte.');
  }
  const confirmation = await askHidden('Ulangi password: ');
  if (password !== confirmation) throw new Error('Password tidak sama.');

  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.appUser.create({
    data: { name, email, password_hash: passwordHash },
  });
  console.log(`Akun admin ${email} berhasil dibuat.`);
}

main()
  .catch((error) => {
    if (error.code === 'P2002') {
      console.error('Email tersebut sudah terdaftar.');
      process.exitCode = 1;
    } else {
      console.error(error.message || 'Gagal membuat akun admin.');
      process.exitCode = 1;
    }
  })
  .finally(() => prisma.$disconnect());
