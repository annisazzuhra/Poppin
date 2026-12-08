import java.time.LocalDateTime;
import java.util.*;
/** Pesanan dengan snapshot harga dan nama produk saat checkout. */
public class Transaksi {
    /** Satu baris item pesanan. */
    public record Item(String id, String nama, long harga, int jumlah) {
        public long subtotal() { return Math.multiplyExact(harga,jumlah); }
    }
    private final String id, customerId, customerNama, waktu;
    private final List<Item> barang;
    private final Pembayaran pembayaran;
    private final boolean selesai;
    public Transaksi(String id,String customerId,String customerNama,String waktu,List<Item> barang,Pembayaran pembayaran,boolean selesai) {
        this.id=id; this.customerId=customerId; this.customerNama=customerNama; this.waktu=waktu;
        this.barang=List.copyOf(barang); this.pembayaran=pembayaran; this.selesai=selesai;
        if (barang.isEmpty()) throw new IllegalArgumentException("Pesanan kosong.");
    }
    public static Transaksi baru(Customer c,List<Item> barang,Pembayaran p) {
        return new Transaksi("POP-"+UUID.randomUUID().toString().substring(0,8).toUpperCase(Locale.ROOT),c.getId(),c.getNama(),LocalDateTime.now().withNano(0).toString(),barang,p,false);
    }
    public String getId(){return id;} public String getCustomerId(){return customerId;} public String getCustomerNama(){return customerNama;}
    public String getWaktu(){return waktu;} public List<Item> getBarang(){return barang;} public Pembayaran getPembayaran(){return pembayaran;}
    public boolean isSelesai(){return selesai;} public long total(){return barang.stream().mapToLong(Item::subtotal).sum();}
    public String status(){return selesai?"Selesai":"Menunggu admin";}
    public Transaksi terima(){ if(selesai) throw new IllegalArgumentException("Pesanan sudah diterima."); return new Transaksi(id,customerId,customerNama,waktu,barang,pembayaran,true); }
    public String header(){return String.join("|",id,customerId,customerNama,waktu,pembayaran.getNama(),""+selesai);}
    public static Transaksi fromLines(String header,List<Item> items){String[] a=header.split("\\|",-1);return new Transaksi(a[0],a[1],a[2],a[3],items,Pembayaran.dariNama(a[4]),Boolean.parseBoolean(a[5]));}
}
