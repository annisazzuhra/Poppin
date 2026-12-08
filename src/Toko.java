import java.io.*;
import java.nio.file.*;
import java.util.*;
/** Aturan bisnis toko. Perubahan disimpan sebelum state aktif diganti. */
public class Toko {
    private final Repository repo;
    private Repository.Data data;
    public Toko(Repository repo) throws IOException {this.repo=repo;data=repo.load();}
    public Akun login(String user,String pass) {
        if(user.equals("admin")&&pass.equals("admin123"))return new Admin("admin","Poppin' Admin");
        if(user.equals("customer")&&pass.equals("pop123"))return new Customer("customer","Poppin' Friend");
        if(user.equals("guest")&&pass.equals("pop123"))return new Customer("guest","Guest Friend");
        throw new IllegalArgumentException("Username atau password salah.");
    }
    public List<Barang> barang(){return data.barang();}
    public List<Transaksi> transaksi(){return data.transaksi();}
    public Barang cari(String id){return new ListBarang(barang()).cari(id);}
    public String database(){return repo.getNama();}
    private void commit(List<Barang> b,List<Transaksi> t) throws IOException {Repository.Data d=new Repository.Data(b,t);repo.save(d);data=d;}
    public void simpanBarang(Barang b) throws IOException {ListBarang l=new ListBarang(barang());l.simpan(b);commit(l.semua(),transaksi());}
    public void hapusBarang(String id) throws IOException {ListBarang l=new ListBarang(barang());l.hapus(id);commit(l.semua(),transaksi());}
    public Transaksi checkout(Customer customer,Pembayaran pembayaran) throws IOException {
        if(customer.getKeranjang().jumlah()==0)throw new IllegalArgumentException("Keranjang masih kosong.");
        ListBarang l=new ListBarang(barang());List<Transaksi.Item> items=new ArrayList<>();
        for(var e:customer.getKeranjang().getBarang().entrySet()){Barang b=l.cari(e.getKey());int n=e.getValue();if(n>b.getStok())throw new IllegalArgumentException("Stok "+b.getNama()+" tidak cukup.");items.add(new Transaksi.Item(b.getId(),b.getNama(),b.getHarga(),n));l.simpan(b.withStok(b.getStok()-n));}
        Transaksi t=Transaksi.baru(customer,items,pembayaran);List<Transaksi> ts=new ArrayList<>(transaksi());ts.add(t);commit(l.semua(),ts);customer.getKeranjang().kosongkan();return t;
    }
    public void terima(String id) throws IOException {List<Transaksi> ts=new ArrayList<>(transaksi());for(int n=0;n<ts.size();n++)if(ts.get(n).getId().equals(id)){ts.set(n,ts.get(n).terima());commit(barang(),ts);return;}throw new IllegalArgumentException("Pesanan tidak ditemukan.");}
    /** Ekspor katalog terkini dalam format TXT yang dapat diimpor ke database baru. */
    public void exportBarang(Path file) throws IOException {List<String> lines=new ArrayList<>();lines.add("# id|nama|kategori|harga|stok|deskripsi|warna");for(Barang b:barang())lines.add(b.toLine());FileRepository.atomic(file,lines);}
}
