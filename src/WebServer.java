import com.sun.net.httpserver.*;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.*;

/**
 * Lightweight built-in HTTP server exposing the Poppin' REST API
 * and serving the interactive pastel web frontend from {@code web/}.
 */
public class WebServer {
    private final Toko toko;
    private final Path webRoot;
    private final Map<String, Akun> sessions = new ConcurrentHashMap<>();
    private HttpServer server;
    private int port;

    public WebServer(Toko toko, Path webRoot) {
        this.toko = toko;
        this.webRoot = webRoot.toAbsolutePath().normalize();
    }

    public int start(int preferredPort) throws IOException {
        IOException lastErr = null;
        for (int p : new int[]{preferredPort, 8081, 8082, 8090, 0}) {
            try {
                server = HttpServer.create(new InetSocketAddress("127.0.0.1", p), 0);
                break;
            } catch (IOException e) {
                lastErr = e;
            }
        }
        if (server == null) throw lastErr != null ? lastErr : new IOException("Gagal memulai HTTP server.");
        this.port = server.getAddress().getPort();

        server.createContext("/api/", this::handleApi);
        server.createContext("/", this::handleStatic);
        server.setExecutor(Executors.newCachedThreadPool());
        server.start();
        return port;
    }

    public void stop() {
        if (server != null) server.stop(0);
    }

    public int getPort() {
        return port;
    }

    public String getUrl() {
        return "http://localhost:" + port;
    }

    private void handleStatic(HttpExchange ex) throws IOException {
        if (!"GET".equalsIgnoreCase(ex.getRequestMethod())) {
            sendText(ex, 405, "text/plain", "Method Not Allowed");
            return;
        }
        String rawPath = ex.getRequestURI().getPath();
        if (rawPath == null || rawPath.equals("/")) rawPath = "/index.html";
        Path target = webRoot.resolve(rawPath.substring(1)).normalize();
        if (!target.startsWith(webRoot) || !Files.isRegularFile(target)) {
            Path fallback = webRoot.resolve("index.html");
            if (Files.isRegularFile(fallback) && !rawPath.contains(".")) {
                target = fallback;
            } else {
                sendText(ex, 404, "text/plain", "Not Found");
                return;
            }
        }
        byte[] bytes = Files.readAllBytes(target);
        Headers h = ex.getResponseHeaders();
        h.set("Content-Type", mimeType(target.getFileName().toString()));
        h.set("Cache-Control", "no-cache");
        ex.sendResponseHeaders(200, bytes.length);
        try (OutputStream os = ex.getResponseBody()) {
            os.write(bytes);
        }
    }

    private void handleApi(HttpExchange ex) throws IOException {
        try {
            String path = ex.getRequestURI().getPath();
            String method = ex.getRequestMethod().toUpperCase(Locale.ROOT);

            if ("OPTIONS".equals(method)) {
                ex.sendResponseHeaders(204, -1);
                return;
            }

            if ("GET".equals(method) && "/api/session".equals(path)) {
                Akun user = currentUser(ex);
                sendJson(ex, 200, sessionJson(user));
                return;
            }

            if ("POST".equals(method) && "/api/login".equals(path)) {
                Map<String, String> body = parseJsonObject(readBody(ex));
                String username = body.getOrDefault("username", "").strip();
                String password = body.getOrDefault("password", "");
                Akun akun;
                synchronized (toko) {
                    akun = toko.login(username, password);
                }
                String sid = UUID.randomUUID().toString();
                sessions.put(sid, akun);
                ex.getResponseHeaders().add("Set-Cookie", "POPPIN_SID=" + sid + "; Path=/; HttpOnly; SameSite=Lax");
                sendJson(ex, 200, sessionJson(akun));
                return;
            }

            if ("POST".equals(method) && "/api/logout".equals(path)) {
                String sid = readCookie(ex, "POPPIN_SID");
                if (sid != null) sessions.remove(sid);
                ex.getResponseHeaders().add("Set-Cookie", "POPPIN_SID=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax");
                sendJson(ex, 200, "{\"ok\":true}");
                return;
            }

            if ("GET".equals(method) && "/api/products".equals(path)) {
                List<Barang> list;
                synchronized (toko) {
                    list = List.copyOf(toko.barang());
                }
                StringBuilder sb = new StringBuilder("[");
                for (int i = 0; i < list.size(); i++) {
                    if (i > 0) sb.append(',');
                    sb.append(barangJson(list.get(i)));
                }
                sb.append(']');
                sendJson(ex, 200, sb.toString());
                return;
            }

            Akun user = currentUser(ex);
            if (user == null) {
                sendJson(ex, 401, errorJson("Silakan login terlebih dahulu."));
                return;
            }

            if ("GET".equals(method) && "/api/cart".equals(path)) {
                Customer c = requireCustomer(user);
                sendJson(ex, 200, cartJson(c));
                return;
            }

            if ("POST".equals(method) && "/api/cart".equals(path)) {
                Customer c = requireCustomer(user);
                Map<String, String> body = parseJsonObject(readBody(ex));
                String productId = body.getOrDefault("productId", "").strip();
                String action = body.getOrDefault("action", "set").strip();
                synchronized (toko) {
                    Barang b = toko.cari(productId);
                    if ("add".equals(action)) {
                        c.getKeranjang().tambah(b);
                    } else if ("remove".equals(action)) {
                        c.getKeranjang().hapus(b.getId());
                    } else if ("clear".equals(action)) {
                        c.getKeranjang().kosongkan();
                    } else {
                        int qty = Integer.parseInt(body.getOrDefault("quantity", "0").strip());
                        c.getKeranjang().setJumlah(b, qty);
                    }
                    sendJson(ex, 200, cartJson(c));
                }
                return;
            }

            if ("POST".equals(method) && "/api/checkout".equals(path)) {
                Customer c = requireCustomer(user);
                Map<String, String> body = parseJsonObject(readBody(ex));
                String methodName = body.getOrDefault("method", "QRIS").strip();
                Pembayaran pembayaran = Pembayaran.dariNama(methodName);
                Transaksi tr;
                synchronized (toko) {
                    tr = toko.checkout(c, pembayaran);
                }
                sendJson(ex, 200, transaksiJson(tr));
                return;
            }

            if ("GET".equals(method) && "/api/orders".equals(path)) {
                List<Transaksi> list;
                synchronized (toko) {
                    if (user instanceof Admin) {
                        list = List.copyOf(toko.transaksi());
                    } else {
                        list = toko.transaksi().stream()
                            .filter(t -> t.getCustomerId().equals(user.getId()))
                            .toList();
                    }
                }
                StringBuilder sb = new StringBuilder("[");
                for (int i = 0; i < list.size(); i++) {
                    if (i > 0) sb.append(',');
                    sb.append(transaksiJson(list.get(i)));
                }
                sb.append(']');
                sendJson(ex, 200, sb.toString());
                return;
            }

            if ("POST".equals(method) && path.startsWith("/api/orders/") && path.endsWith("/approve")) {
                requireAdmin(user);
                String id = URLDecoder.decode(
                    path.substring("/api/orders/".length(), path.length() - "/approve".length()),
                    StandardCharsets.UTF_8
                );
                synchronized (toko) {
                    toko.terima(id);
                    Transaksi updated = toko.transaksi().stream()
                        .filter(t -> t.getId().equals(id))
                        .findFirst()
                        .orElseThrow(() -> new IllegalArgumentException("Pesanan tidak ditemukan."));
                    sendJson(ex, 200, transaksiJson(updated));
                }
                return;
            }

            if ("GET".equals(method) && path.startsWith("/api/orders/") && path.endsWith("/invoice")) {
                String id = URLDecoder.decode(
                    path.substring("/api/orders/".length(), path.length() - "/invoice".length()),
                    StandardCharsets.UTF_8
                );
                synchronized (toko) {
                    Transaksi tr = toko.transaksi().stream()
                        .filter(t -> t.getId().equals(id))
                        .findFirst()
                        .orElseThrow(() -> new IllegalArgumentException("Pesanan tidak ditemukan."));
                    if (!(user instanceof Admin) && !tr.getCustomerId().equals(user.getId())) {
                        sendJson(ex, 403, errorJson("Tidak memiliki akses ke pesanan ini."));
                        return;
                    }
                    Invoice inv = new Invoice(tr);
                    sendJson(ex, 200, "{\"text\":" + q(inv.teks()) + ",\"order\":" + transaksiJson(tr) + "}");
                }
                return;
            }

            if ("POST".equals(method) && "/api/admin/products".equals(path)) {
                requireAdmin(user);
                Map<String, String> body = parseJsonObject(readBody(ex));
                String rawId = body.getOrDefault("id", "").strip();
                String id = rawId.isEmpty() ? "P-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(Locale.ROOT) : rawId;
                String nama = body.getOrDefault("nama", "");
                String kategori = body.getOrDefault("kategori", "Blind Box");
                long harga = Long.parseLong(body.getOrDefault("harga", "0").strip());
                int stok = Integer.parseInt(body.getOrDefault("stok", "0").strip());
                String deskripsi = body.getOrDefault("deskripsi", "");
                String warna = body.getOrDefault("warna", "pink");
                Barang barang = new Barang(id, nama, kategori, harga, stok, deskripsi, warna);
                synchronized (toko) {
                    toko.simpanBarang(barang);
                }
                sendJson(ex, 200, barangJson(barang));
                return;
            }

            if ("DELETE".equals(method) && path.startsWith("/api/admin/products/")) {
                requireAdmin(user);
                String id = URLDecoder.decode(path.substring("/api/admin/products/".length()), StandardCharsets.UTF_8);
                synchronized (toko) {
                    toko.hapusBarang(id);
                }
                sendJson(ex, 200, "{\"ok\":true}");
                return;
            }

            if ("GET".equals(method) && "/api/admin/export".equals(path)) {
                requireAdmin(user);
                StringBuilder sb = new StringBuilder("# id|nama|kategori|harga|stok|deskripsi|warna\n");
                synchronized (toko) {
                    for (Barang b : toko.barang()) {
                        sb.append(b.toLine()).append('\n');
                    }
                }
                byte[] bytes = sb.toString().getBytes(StandardCharsets.UTF_8);
                ex.getResponseHeaders().set("Content-Type", "text/plain; charset=utf-8");
                ex.getResponseHeaders().set("Content-Disposition", "attachment; filename=\"barang.txt\"");
                ex.sendResponseHeaders(200, bytes.length);
                try (OutputStream os = ex.getResponseBody()) {
                    os.write(bytes);
                }
                return;
            }

            sendJson(ex, 404, errorJson("Endpoint tidak ditemukan."));
        } catch (NumberFormatException e) {
            sendJson(ex, 400, errorJson("Harga dan stok harus berupa angka yang valid."));
        } catch (IllegalArgumentException e) {
            sendJson(ex, 400, errorJson(e.getMessage()));
        } catch (SecurityException e) {
            sendJson(ex, 403, errorJson(e.getMessage()));
        } catch (Exception e) {
            sendJson(ex, 500, errorJson("Terjadi kesalahan server: " + e.getMessage()));
        }
    }

    private Customer requireCustomer(Akun user) {
        if (!(user instanceof Customer c)) {
            throw new SecurityException("Fitur ini khusus untuk akun pelanggan.");
        }
        return c;
    }

    private Admin requireAdmin(Akun user) {
        if (!(user instanceof Admin a)) {
            throw new SecurityException("Fitur ini khusus untuk admin.");
        }
        return a;
    }

    private Akun currentUser(HttpExchange ex) {
        String sid = readCookie(ex, "POPPIN_SID");
        return sid == null ? null : sessions.get(sid);
    }

    private String readCookie(HttpExchange ex, String name) {
        List<String> cookies = ex.getRequestHeaders().get("Cookie");
        if (cookies == null) return null;
        for (String header : cookies) {
            for (String part : header.split(";")) {
                String[] kv = part.trim().split("=", 2);
                if (kv.length == 2 && kv[0].trim().equals(name)) {
                    return kv[1].trim();
                }
            }
        }
        return null;
    }

    private String sessionJson(Akun user) {
        String db;
        synchronized (toko) {
            db = toko.database();
        }
        if (user == null) {
            return "{\"authenticated\":false,\"database\":" + q(db) + "}";
        }
        return "{\"authenticated\":true,\"database\":" + q(db)
            + ",\"user\":{\"id\":" + q(user.getId())
            + ",\"nama\":" + q(user.getNama())
            + ",\"role\":" + q(user.getRole())
            + ",\"isAdmin\":" + (user instanceof Admin) + "}}";
    }

    private String cartJson(Customer c) {
        Map<String, Integer> map = c.getKeranjang().getBarang();
        StringBuilder items = new StringBuilder("[");
        long total = 0;
        int count = 0;
        boolean first = true;
        for (var e : map.entrySet()) {
            try {
                Barang b = toko.cari(e.getKey());
                int qty = e.getValue();
                long sub = b.getHarga() * qty;
                total += sub;
                count += qty;
                if (!first) items.append(',');
                first = false;
                items.append("{\"product\":").append(barangJson(b))
                    .append(",\"quantity\":").append(qty)
                    .append(",\"subtotal\":").append(sub).append('}');
            } catch (IllegalArgumentException ignored) {
                // Product removed from catalog
            }
        }
        items.append(']');
        return "{\"items\":" + items + ",\"total\":" + total + ",\"count\":" + count + "}";
    }

    private String barangJson(Barang b) {
        return "{\"id\":" + q(b.getId())
            + ",\"nama\":" + q(b.getNama())
            + ",\"kategori\":" + q(b.getKategori())
            + ",\"harga\":" + b.getHarga()
            + ",\"stok\":" + b.getStok()
            + ",\"deskripsi\":" + q(b.getDeskripsi())
            + ",\"warna\":" + q(b.getWarna()) + "}";
    }

    private String transaksiJson(Transaksi t) {
        StringBuilder items = new StringBuilder("[");
        List<Transaksi.Item> list = t.getBarang();
        for (int i = 0; i < list.size(); i++) {
            if (i > 0) items.append(',');
            var it = list.get(i);
            items.append("{\"id\":").append(q(it.id()))
                .append(",\"nama\":").append(q(it.nama()))
                .append(",\"harga\":").append(it.harga())
                .append(",\"jumlah\":").append(it.jumlah())
                .append(",\"subtotal\":").append(it.subtotal()).append('}');
        }
        items.append(']');
        return "{\"id\":" + q(t.getId())
            + ",\"customerId\":" + q(t.getCustomerId())
            + ",\"customerNama\":" + q(t.getCustomerNama())
            + ",\"waktu\":" + q(t.getWaktu())
            + ",\"metode\":" + q(t.getPembayaran().getNama())
            + ",\"instruksi\":" + q(t.getPembayaran().getInstruksi())
            + ",\"selesai\":" + t.isSelesai()
            + ",\"status\":" + q(t.status())
            + ",\"total\":" + t.total()
            + ",\"items\":" + items + "}";
    }

    private static String errorJson(String msg) {
        return "{\"error\":" + q(msg == null ? "Terjadi kesalahan." : msg) + "}";
    }

    private static String q(String s) {
        if (s == null) return "null";
        StringBuilder sb = new StringBuilder("\"");
        for (int i = 0; i < s.length(); i++) {
            char ch = s.charAt(i);
            switch (ch) {
                case '"' -> sb.append("\\\"");
                case '\\' -> sb.append("\\\\");
                case '\b' -> sb.append("\\b");
                case '\f' -> sb.append("\\f");
                case '\n' -> sb.append("\\n");
                case '\r' -> sb.append("\\r");
                case '\t' -> sb.append("\\t");
                default -> {
                    if (ch < 0x20) sb.append(String.format("\\u%04x", (int) ch));
                    else sb.append(ch);
                }
            }
        }
        sb.append('"');
        return sb.toString();
    }

    private static String readBody(HttpExchange ex) throws IOException {
        try (InputStream is = ex.getRequestBody()) {
            return new String(is.readAllBytes(), StandardCharsets.UTF_8);
        }
    }

    /** Minimal flat JSON object parser supporting strings, numbers, booleans, and null. */
    static Map<String, String> parseJsonObject(String json) {
        Map<String, String> map = new LinkedHashMap<>();
        if (json == null || json.isBlank()) return map;
        int i = skipWs(json, 0);
        if (i >= json.length() || json.charAt(i) != '{') {
            throw new IllegalArgumentException("Payload JSON tidak valid.");
        }
        i++;
        while (true) {
            i = skipWs(json, i);
            if (i >= json.length()) break;
            if (json.charAt(i) == '}') break;
            if (json.charAt(i) == ',') { i++; continue; }
            if (json.charAt(i) != '"') throw new IllegalArgumentException("Key JSON tidak valid.");
            String[] keyRes = readJsonString(json, i);
            String key = keyRes[0];
            i = skipWs(json, Integer.parseInt(keyRes[1]));
            if (i >= json.length() || json.charAt(i) != ':') throw new IllegalArgumentException("Format JSON tidak valid.");
            i = skipWs(json, i + 1);
            if (i >= json.length()) throw new IllegalArgumentException("Value JSON kosong.");
            char c = json.charAt(i);
            if (c == '"') {
                String[] valRes = readJsonString(json, i);
                map.put(key, valRes[0]);
                i = Integer.parseInt(valRes[1]);
            } else {
                int start = i;
                while (i < json.length() && ",}".indexOf(json.charAt(i)) < 0) i++;
                String raw = json.substring(start, i).trim();
                map.put(key, "null".equals(raw) ? "" : raw);
            }
        }
        return map;
    }

    private static int skipWs(String s, int i) {
        while (i < s.length() && Character.isWhitespace(s.charAt(i))) i++;
        return i;
    }

    private static String[] readJsonString(String s, int start) {
        StringBuilder sb = new StringBuilder();
        int i = start + 1;
        while (i < s.length()) {
            char c = s.charAt(i++);
            if (c == '"') return new String[]{sb.toString(), String.valueOf(i)};
            if (c == '\\' && i < s.length()) {
                char esc = s.charAt(i++);
                switch (esc) {
                    case '"', '\\', '/' -> sb.append(esc);
                    case 'b' -> sb.append('\b');
                    case 'f' -> sb.append('\f');
                    case 'n' -> sb.append('\n');
                    case 'r' -> sb.append('\r');
                    case 't' -> sb.append('\t');
                    case 'u' -> {
                        if (i + 4 <= s.length()) {
                            sb.append((char) Integer.parseInt(s.substring(i, i + 4), 16));
                            i += 4;
                        }
                    }
                    default -> sb.append(esc);
                }
            } else {
                sb.append(c);
            }
        }
        throw new IllegalArgumentException("String JSON tidak tertutup.");
    }

    private static void sendJson(HttpExchange ex, int status, String json) throws IOException {
        sendText(ex, status, "application/json; charset=utf-8", json);
    }

    private static void sendText(HttpExchange ex, int status, String contentType, String body) throws IOException {
        byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
        ex.getResponseHeaders().set("Content-Type", contentType);
        ex.getResponseHeaders().set("Cache-Control", "no-store");
        ex.sendResponseHeaders(status, bytes.length);
        try (OutputStream os = ex.getResponseBody()) {
            os.write(bytes);
        }
    }

    private static String mimeType(String name) {
        String lower = name.toLowerCase(Locale.ROOT);
        if (lower.endsWith(".html")) return "text/html; charset=utf-8";
        if (lower.endsWith(".css")) return "text/css; charset=utf-8";
        if (lower.endsWith(".js")) return "application/javascript; charset=utf-8";
        if (lower.endsWith(".svg")) return "image/svg+xml";
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".json")) return "application/json; charset=utf-8";
        return "application/octet-stream";
    }
}
