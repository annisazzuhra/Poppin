/** Simulasi pembayaran saat barang diterima. */
public class COD extends Pembayaran {
    @Override public String getNama() { return "COD"; }
    @Override public String getInstruksi() { return "Simulasi bayar saat pesanan diterima."; }
}
