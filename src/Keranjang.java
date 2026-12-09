import java.util.*;
/** Menyimpan jumlah produk yang dipilih pelanggan. */
public class Keranjang {
    private final LinkedHashMap<String,Integer> barang = new LinkedHashMap<>();
    public void tambah(Barang b) { setJumlah(b, barang.getOrDefault(b.getId(),0)+1); }
    public void setJumlah(Barang b,int jumlah) {
        if (jumlah < 0 || jumlah > b.getStok()) throw new IllegalArgumentException("Jumlah melebihi stok tersedia.");
        if (jumlah == 0) barang.remove(b.getId()); else barang.put(b.getId(),jumlah);
    }
    public void hapus(String id) { barang.remove(id); }
    public Map<String,Integer> getBarang() { return Collections.unmodifiableMap(new LinkedHashMap<>(barang)); }
    public int jumlah() { return barang.values().stream().mapToInt(Integer::intValue).sum(); }
    public void kosongkan() { barang.clear(); }
}
