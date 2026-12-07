/** Identitas pengguna yang digunakan untuk login. */
public abstract class Akun {
    private final String id, nama;
    protected Akun(String id, String nama) { this.id = id; this.nama = nama; }
    public String getId() { return id; }
    public String getNama() { return nama; }
    public abstract String getRole();
}
