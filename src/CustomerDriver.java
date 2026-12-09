import java.io.IOException;
import java.util.List;
/** Mengatur keranjang, checkout dan riwayat milik pelanggan aktif. */
public class CustomerDriver extends Driver {
    private final Customer akun;
    public CustomerDriver(Toko toko,Customer akun){super(toko);this.akun=akun;}
    @Override public Customer getAkun(){return akun;}
    @Override public void tampilkan(PoppinUI ui){ui.katalog();}
    public Transaksi checkout(Pembayaran p)throws IOException{return toko.checkout(akun,p);}
    public List<Transaksi> riwayat(){return toko.transaksi().stream().filter(t->t.getCustomerId().equals(akun.getId())).toList();}
}
