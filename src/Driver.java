/** Abstraksi pengendali untuk setiap jenis akun. */
public abstract class Driver {
    protected final Toko toko;
    protected Driver(Toko toko){this.toko=toko;}
    public abstract Akun getAkun();
    public abstract void tampilkan(PoppinUI ui);
}
