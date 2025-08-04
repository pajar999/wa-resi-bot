const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const axios = require('axios');

const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: {
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  },
});

client.on('qr', (qr) => {
  qrcode.generate(qr, { small: true });
  console.log('Scan QR dengan WhatsApp Anda');
});

client.on('ready', () => {
  console.log('✅ Bot siap!');
});

const menuUtama = `Hai! 👋  
Selamat datang di *ADA Express Bot* — asisten otomatis untuk bantu kirim & lacak paket Anda.

Silakan pilih layanan yang Anda butuhkan:

1. Cek Resi 📦  
2. Web Resmi 🌐  
3. Layanan Kami  🚚
4. Hubungi Customer Service 👩‍💼  
5. Hubungi Tim Marketing 📞  
0. Kembali ke Menu Utama 🔁  `;

let userState = {};

client.on('message', async (msg) => {
  const chatId = msg.from;
  const pesan = msg.body.trim();

  // Tangani pengiriman nomor resi
  if (userState[chatId] === 'CEK_RESI') {
    userState[chatId] = null;
    await msg.reply('🔎 Sedang mencari informasi resi...');
    const resi = pesan;

    try {
      const response = await axios.get(`https://apps.adaexpress.id/apiv1/cekresi?awb=${resi}`);
      const data = response.data;

      if (data.found && data.history && data.history.length > 0) {
        let teks = `🔍 Status Resi: *${resi}*\n📦 Status: *${data.status}*\n\n📜 Riwayat:\n`;
        data.history.reverse().forEach((item) => {
          const line = `• ${item.time}\n  ${item.description.replace(/<[^>]*>?/gm, '')}\n`;
          teks += line;
        });
        await msg.reply(teks);
      } else {
        await msg.reply('❌ Resi tidak ditemukan atau belum tersedia.');
      }
    } catch (err) {
      await msg.reply('⚠️ Gagal mengambil data resi. Coba lagi nanti.');
    }

    return;
  }

  // Menu logika
  switch (pesan) {
    case '1':
      userState[chatId] = 'CEK_RESI';
      await msg.reply('Silakan kirimkan nomor resi Anda (contoh: TGR029189)');
      break;

    case '2':
      await msg.reply('🌐 Web Resmi: https://adaexpress.id');
      break;

    case '3':
      await msg.reply(`🚛 *Layanan Kami*:
• Pengiriman Darat
• Pengiriman Laut
• Pengiriman Udara
• Tracking resi online`);
      break;

    case '4':
      await msg.reply('📞 Hubungi Customer Service:\nhttps://wa.me/6282124118196');
      break;

    case '5':
      await msg.reply('📞 Hubungi Tim Marketing:\nhttps://wa.me/6285891702088');
      break;

    case '0':
      await msg.reply(menuUtama);
      break;

    default:
      await msg.reply(menuUtama);
      break;
  }
});

client.initialize();
