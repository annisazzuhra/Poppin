/** Simulasi pembayaran QRIS. */
public class QRIS extends Pembayaran {
    @Override public String getNama() { return "QRIS"; }
    @Override public String getInstruksi() { return "Simulasi QRIS — tidak ada kode pembayaran atau transfer uang sungguhan."; }
}
