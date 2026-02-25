export const generateWhatsAppLink = (planName) => {
  const phoneNumber = "6281234567890"; // ganti dengan nomor kamu

  const message = `Halo, saya tertarik dengan paket ${planName} di aplikasi pencatatan produk. Mohon informasi lebih lanjut.`;

  const encodedMessage = encodeURIComponent(message);

  return `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
};