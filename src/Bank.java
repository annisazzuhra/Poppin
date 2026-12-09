/** Simulasi transfer bank. */
public class Bank extends Pembayaran {
    @Override public String getNama() { return "Bank"; }
    @Override public String getInstruksi() { return "Simulasi transfer bank — tidak ada nomor rekening atau transfer sungguhan."; }
}
