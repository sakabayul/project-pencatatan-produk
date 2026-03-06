export const generateWhatsAppLink = (planName, subscriptions, user) => {
  const phoneNumber = import.meta.env.VITE_WHATSAPP_NUMBER_KEY;

  const currentPlan = subscriptions?.planName || "Beginner";
  const userId = user?.id || "-";
  const email = user?.email || "-";
  const name = user?.name || "-";
  const subscriptionId = subscriptions?.id || "-"

  const message = `
    Halo Admin,

    Saya ingin melakukan upgrade paket pada aplikasi *FAST NOTE*.

    Detail akun saya:
    ID: ${userId}
    Nama: ${name}
    Email: ${email}

    No Pelanggan: ${subscriptionId}
    Paket saat ini: ${currentPlan}
    Paket yang ingin diupgrade: ${planName}

    Mohon informasi mengenai proses upgrade dan pembayarannya.

    Terima kasih.
  `;

  const encodedMessage = encodeURIComponent(message.trim());

  return `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
};