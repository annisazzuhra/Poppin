/** Bukti transaksi hanya tersedia setelah admin menyetujui pesanan. */
public class Invoice {
    private final Transaksi transaksi;
    private final Pembayaran pembayaran;
    public Invoice(Transaksi t) { if (!t.isSelesai()) throw new IllegalArgumentException("Invoice belum tersedia."); transaksi=t; pembayaran=t.getPembayaran(); }
    public String teks() {
        StringBuilder s=new StringBuilder("POPPIN'  /  INVOICE\n========================================\n");
        s.append("Pesanan : ").append(transaksi.getId()).append("\nPelanggan: ").append(transaksi.getCustomerNama()).append("\nTanggal : ").append(transaksi.getWaktu().replace('T',' ')).append("\nMetode  : ").append(pembayaran.getNama()).append(" (simulasi)\nStatus  : Selesai\n----------------------------------------\n");
        for(var i:transaksi.getBarang()) s.append(i.nama()).append("\n  ").append(i.jumlah()).append(" x ").append(Theme.rupiah(i.harga())).append(" = ").append(Theme.rupiah(i.subtotal())).append("\n");
        return s.append("----------------------------------------\nTOTAL: ").append(Theme.rupiah(transaksi.total())).append("\n\nThank you for popping by!\n").toString();
    }
}
