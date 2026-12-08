import java.io.*;
import java.nio.file.*;
import java.sql.*;
import java.util.*;
/** Implementasi JDBC opsional. Impor awal berasal dari data/barang.txt. */
public class SqliteRepository implements Repository {
    private final String url;
    public SqliteRepository(Path folder) throws IOException {
        Files.createDirectories(folder);url="jdbc:sqlite:"+folder.resolve("poppin.db").toAbsolutePath();
        try(Connection c=DriverManager.getConnection(url);Statement s=c.createStatement()){
            s.executeUpdate("CREATE TABLE IF NOT EXISTS products (id TEXT PRIMARY KEY, data TEXT NOT NULL)");
            s.executeUpdate("CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, header TEXT NOT NULL)");
            s.executeUpdate("CREATE TABLE IF NOT EXISTS order_items (order_id TEXT, pos INTEGER, product_id TEXT, name TEXT, price INTEGER, qty INTEGER, PRIMARY KEY(order_id,pos))");
            s.executeUpdate("CREATE TABLE IF NOT EXISTS metadata (id INTEGER PRIMARY KEY)");
            boolean init;try(ResultSet r=s.executeQuery("SELECT id FROM metadata WHERE id=1")){init=r.next();}
            if(!init)save(new Data(FileRepository.bacaProduk(folder.resolve("barang.txt")),List.of()));
        }catch(SQLException e){throw new IOException("SQLite tidak tersedia. Pasang SQLite JDBC atau gunakan mode TXT.",e);}
    }
    @Override public Data load() throws IOException {
        List<Barang> b=new ArrayList<>();List<Transaksi> t=new ArrayList<>();
        try(Connection c=DriverManager.getConnection(url);Statement s=c.createStatement()){
            try(ResultSet r=s.executeQuery("SELECT data FROM products ORDER BY id")){while(r.next())b.add(Barang.fromLine(r.getString(1)));}
            try(ResultSet r=s.executeQuery("SELECT id, header FROM orders ORDER BY rowid");PreparedStatement q=c.prepareStatement("SELECT product_id,name,price,qty FROM order_items WHERE order_id=? ORDER BY pos")){
                while(r.next()){q.setString(1,r.getString(1));List<Transaksi.Item> items=new ArrayList<>();try(ResultSet a=q.executeQuery()){while(a.next())items.add(new Transaksi.Item(a.getString(1),a.getString(2),a.getLong(3),a.getInt(4)));}t.add(Transaksi.fromLines(r.getString(2),items));}
            }
            return new Data(b,t);
        }catch(SQLException|RuntimeException e){throw new IOException("Gagal membaca SQLite.",e);}
    }
    @Override public void save(Data d) throws IOException {
        try(Connection c=DriverManager.getConnection(url)){c.setAutoCommit(false);
            try(Statement s=c.createStatement();PreparedStatement b=c.prepareStatement("INSERT INTO products VALUES (?,?)");PreparedStatement t=c.prepareStatement("INSERT INTO orders VALUES (?,?)");PreparedStatement i=c.prepareStatement("INSERT INTO order_items VALUES (?,?,?,?,?,?)")){
                s.executeUpdate("DELETE FROM order_items");s.executeUpdate("DELETE FROM orders");s.executeUpdate("DELETE FROM products");
                for(Barang x:d.barang()){b.setString(1,x.getId());b.setString(2,x.toLine());b.executeUpdate();}
                for(Transaksi x:d.transaksi()){t.setString(1,x.getId());t.setString(2,x.header());t.executeUpdate();int p=0;for(var a:x.getBarang()){i.setString(1,x.getId());i.setInt(2,p++);i.setString(3,a.id());i.setString(4,a.nama());i.setLong(5,a.harga());i.setInt(6,a.jumlah());i.executeUpdate();}}
                s.executeUpdate("INSERT OR IGNORE INTO metadata VALUES (1)");c.commit();
            }catch(SQLException e){c.rollback();throw e;}
        }catch(SQLException e){throw new IOException("Gagal menyimpan SQLite.",e);}
    }
    @Override public String getNama(){return "SQLite";}
}
