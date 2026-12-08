import java.io.IOException;
import java.util.List;
/** Kontrak persistensi untuk database lokal atau SQLite. */
public interface Repository {
    record Data(List<Barang> barang,List<Transaksi> transaksi) {
        public Data { barang=List.copyOf(barang); transaksi=List.copyOf(transaksi); }
    }
    Data load() throws IOException;
    void save(Data data) throws IOException;
    String getNama();
}
