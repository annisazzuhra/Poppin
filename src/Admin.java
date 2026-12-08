/** Akun dengan akses pengelolaan toko. */
public class Admin extends Akun {
    public Admin(String id, String nama) { super(id, nama); }
    @Override public String getRole() { return "Admin"; }
}
