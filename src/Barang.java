/** Produk katalog. Perubahan dilakukan dengan membuat objek pengganti. */
public class Barang {
    private final String id, nama, kategori, deskripsi, warna;
    private final long harga;
    private final int stok;
    public Barang(String id, String nama, String kategori, long harga, int stok, String deskripsi, String warna) {
        this.id = valid(id); this.nama = valid(nama); this.kategori = valid(kategori);
        this.deskripsi = valid(deskripsi); this.warna = valid(warna);
        if (harga <= 0 || harga > 100_000_000 || stok < 0 || stok > 100000) throw new IllegalArgumentException("Harga atau stok tidak valid.");
        this.harga = harga; this.stok = stok;
    }
    private static String valid(String s) {
        if (s == null || s.isBlank() || s.contains("|") || s.contains("\n") || s.contains("\r")) throw new IllegalArgumentException("Isi kolom dengan teks tanpa tanda | atau baris baru.");
        return s.strip();
    }
    public String getId() { return id; }
    public String getNama() { return nama; }
    public String getKategori() { return kategori; }
    public String getDeskripsi() { return deskripsi; }
    public String getWarna() { return warna; }
    public long getHarga() { return harga; }
    public int getStok() { return stok; }
    public Barang withStok(int jumlah) { return new Barang(id,nama,kategori,harga,jumlah,deskripsi,warna); }
    public String toLine() { return String.join("|",id,nama,kategori,""+harga,""+stok,deskripsi,warna); }
    public static Barang fromLine(String line) {
        String[] p = line.split("\\|",-1);
        if (p.length != 7) throw new IllegalArgumentException("Format produk tidak valid.");
        return new Barang(p[0],p[1],p[2],Long.parseLong(p[3]),Integer.parseInt(p[4]),p[5],p[6]);
    }
}
