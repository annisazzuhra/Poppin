import java.util.*;
/** Koleksi produk dengan pencarian berdasarkan ID. */
public class ListBarang {
    private final ArrayList<Barang> barang;
    public ListBarang(Collection<Barang> barang) { this.barang = new ArrayList<>(barang); }
    public List<Barang> semua() { return List.copyOf(barang); }
    public Barang cari(String id) { return barang.stream().filter(b -> b.getId().equals(id)).findFirst().orElseThrow(() -> new IllegalArgumentException("Produk tidak ditemukan.")); }
    public void simpan(Barang b) { barang.removeIf(x -> x.getId().equals(b.getId())); barang.add(b); barang.sort(Comparator.comparing(Barang::getId)); }
    public void hapus(String id) { cari(id); barang.removeIf(b -> b.getId().equals(id)); }
}
