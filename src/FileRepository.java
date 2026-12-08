import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
/** Database berbasis file teks: seluruh data utama disimpan dalam satu snapshot atomik. */
public class FileRepository implements Repository {
    private final Path folder, db, produk;
    public FileRepository(Path folder) throws IOException {this.folder=folder; Files.createDirectories(folder);db=folder.resolve("poppin-store.txt");produk=folder.resolve("barang.txt");}
    public static List<Barang> bacaProduk(Path file) throws IOException {
        List<Barang> result=new ArrayList<>();
        for(String line:Files.readAllLines(file,StandardCharsets.UTF_8)) if(!line.isBlank()&&!line.startsWith("#")) result.add(Barang.fromLine(line));
        return result;
    }
    @Override public Data load() throws IOException {
        if(!Files.exists(db)){ Data d=new Data(bacaProduk(produk),List.of());save(d);return d; }
        List<Barang> b=new ArrayList<>(); List<Transaksi> t=new ArrayList<>(); List<Transaksi.Item> items=new ArrayList<>(); String header=null;
        try {
            for(String line:Files.readAllLines(db,StandardCharsets.UTF_8)){
                if(line.startsWith("B|")) b.add(Barang.fromLine(line.substring(2)));
                else if(line.startsWith("T|")){ if(header!=null)t.add(Transaksi.fromLines(header,items)); header=line.substring(2); items=new ArrayList<>(); }
                else if(line.startsWith("I|")){String[] p=line.substring(2).split("\\|",-1);items.add(new Transaksi.Item(p[0],p[1],Long.parseLong(p[2]),Integer.parseInt(p[3])));}
            }
            if(header!=null)t.add(Transaksi.fromLines(header,items));
        } catch(RuntimeException e){throw new IOException("Data penyimpanan rusak.",e);}
        return new Data(b,t);
    }
    @Override public void save(Data data) throws IOException {
        List<String> lines=new ArrayList<>();lines.add("# Poppin local store v1");
        for(Barang b:data.barang())lines.add("B|"+b.toLine());
        for(Transaksi t:data.transaksi()){lines.add("T|"+t.header());for(var i:t.getBarang())lines.add("I|"+i.id()+"|"+i.nama()+"|"+i.harga()+"|"+i.jumlah());}
        atomic(db,lines);
    }
    public static void atomic(Path target,List<String> lines) throws IOException {
        Path tmp=Files.createTempFile(target.toAbsolutePath().getParent(),"poppin-",".tmp");
        try{Files.write(tmp,lines,StandardCharsets.UTF_8);try{Files.move(tmp,target,StandardCopyOption.REPLACE_EXISTING,StandardCopyOption.ATOMIC_MOVE);}catch(AtomicMoveNotSupportedException e){Files.move(tmp,target,StandardCopyOption.REPLACE_EXISTING);}}finally{Files.deleteIfExists(tmp);}
    }
    @Override public String getNama(){return "Local TXT";}
}
