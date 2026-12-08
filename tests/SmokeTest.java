import java.nio.file.*;
/** Uji alur bisnis tanpa membuka GUI. */
public class SmokeTest {
    private static void check(boolean b,String s){if(!b)throw new AssertionError(s);}
    private static void expect(Runnable r){try{r.run();throw new AssertionError("Seharusnya terjadi exception");}catch(IllegalArgumentException expected){}}
    public static void main(String[] args)throws Exception{
        Path temp=Files.createTempDirectory("poppin-test-");Files.copy(Path.of("data/barang.txt"),temp.resolve("barang.txt"));
        Toko t=new Toko(new FileRepository(temp));check(t.barang().size()==12,"seed");expect(()->t.login("admin","wrong"));check(t.login("admin","admin123") instanceof Admin,"admin login");
        Customer c=(Customer)t.login("customer","pop123");Customer other=(Customer)t.login("guest","pop123");Barang b=t.cari("P001");int stock=b.getStok();expect(()->c.getKeranjang().setJumlah(b,stock+1));c.getKeranjang().tambah(b);c.getKeranjang().tambah(b);
        Transaksi tr=t.checkout(c,new QRIS());check(!tr.isSelesai(),"pending");check(tr.total()==2*b.getHarga(),"total");check(t.cari(b.getId()).getStok()==stock-2,"stock");check(c.getKeranjang().jumlah()==0,"clear");expect(()->new Invoice(tr));check(new CustomerDriver(t,other).riwayat().isEmpty(),"isolation");
        t.terima(tr.getId());Transaksi done=t.transaksi().get(0);check(done.isSelesai(),"approval");check(new Invoice(done).teks().contains("TOTAL"),"invoice");
        t.simpanBarang(new Barang("TEST","Test plush","Plushie",12345,5,"test","mint"));check(t.cari("TEST").getStok()==5,"add");t.simpanBarang(t.cari("TEST").withStok(2));check(t.cari("TEST").getStok()==2,"edit");t.hapusBarang("TEST");expect(()->t.cari("TEST"));
        Toko reload=new Toko(new FileRepository(temp));check(reload.transaksi().get(0).isSelesai(),"persist order");check(reload.cari(b.getId()).getStok()==stock-2,"persist stock");reload.exportBarang(temp.resolve("export.txt"));check(FileRepository.bacaProduk(temp.resolve("export.txt")).size()==12,"export");
        for(Pembayaran pay:new Pembayaran[]{new Bank(),new COD()}){c.getKeranjang().tambah(reload.cari("P002"));check(reload.checkout(c,pay).getPembayaran().getNama().equals(pay.getNama()),"method");}
        System.out.println("PASS: login, validasi stok, checkout QRIS/Bank/COD, approval, invoice, CRUD, persistensi, ekspor TXT, isolasi pelanggan.");
    }
}
