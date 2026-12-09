/** Akun pelanggan yang memiliki keranjang dan riwayat invoice. */
public class Customer extends Akun {
    private final Keranjang keranjang = new Keranjang();
    public Customer(String id, String nama) { super(id, nama); }
    public Keranjang getKeranjang() { return keranjang; }
    @Override public String getRole() { return "Pelanggan"; }
}
