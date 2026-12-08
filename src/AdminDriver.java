import java.io.IOException;
/** Menghubungkan tampilan admin dengan operasi toko. */
public class AdminDriver extends Driver {
    private final Admin akun;
    public AdminDriver(Toko toko,Admin akun){super(toko);this.akun=akun;}
    @Override public Admin getAkun(){return akun;}
    @Override public void tampilkan(PoppinUI ui){ui.admin();}
    public void simpan(Barang b)throws IOException{toko.simpanBarang(b);}
    public void hapus(String id)throws IOException{toko.hapusBarang(id);}
    public void terima(String id)throws IOException{toko.terima(id);}
}
