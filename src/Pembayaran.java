/** Abstraksi metode pembayaran. Semua pembayaran pada proyek ini adalah simulasi. */
public abstract class Pembayaran {
    public abstract String getNama();
    public abstract String getInstruksi();
    public static Pembayaran dariNama(String nama) {
        return switch(nama) { case "QRIS" -> new QRIS(); case "Bank" -> new Bank(); case "COD" -> new COD(); default -> throw new IllegalArgumentException("Metode tidak dikenal."); };
    }
    @Override public String toString() { return getNama(); }
}
