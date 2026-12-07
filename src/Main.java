import javax.swing.*;
import java.awt.*;
import java.net.URI;
import java.nio.file.*;
import java.util.Arrays;

/**
 * Titik masuk aplikasi Poppin'.
 * Secara default menjalankan Poppin' Web Studio (HTTP server + Web UI interaktif)
 * dan menyediakan opsi {@code --swing} untuk antarmuka desktop klasik serta {@code --sqlite}.
 */
public class Main {
    public static void main(String[] args) throws Exception {
        var argList = Arrays.asList(args);
        boolean useSqlite = argList.contains("--sqlite");
        boolean swingOnly = argList.contains("--swing");
        boolean headless = argList.contains("--headless") || GraphicsEnvironment.isHeadless();

        Path data = Path.of("data");
        Repository repo = useSqlite ? new SqliteRepository(data) : new FileRepository(data);
        Toko toko = new Toko(repo);

        if (swingOnly) {
            SwingUtilities.invokeLater(() -> launchSwing(toko));
            return;
        }

        WebServer webServer = new WebServer(toko, Path.of("web"));
        int port = webServer.start(8080);
        String url = webServer.getUrl();
        System.out.println("Poppin' Web Studio aktif di: " + url + " (" + toko.database() + ")");

        if (headless) {
            Runtime.getRuntime().addShutdownHook(new Thread(webServer::stop));
            Thread.currentThread().join();
            return;
        }

        openBrowser(url);

        SwingUtilities.invokeLater(() -> {
            try {
                UIManager.setLookAndFeel(UIManager.getCrossPlatformLookAndFeelClassName());
                Theme.setup();
                JFrame frame = new JFrame("Poppin' Web Studio");
                frame.setDefaultCloseOperation(WindowConstants.EXIT_ON_CLOSE);
                frame.addWindowListener(new java.awt.event.WindowAdapter() {
                    @Override
                    public void windowClosing(java.awt.event.WindowEvent e) {
                        webServer.stop();
                    }
                });

                JPanel root = new JPanel(new BorderLayout(0, 14));
                root.setBackground(Theme.BG);
                root.setBorder(Theme.pad(22, 24, 22, 24));

                JPanel hero = Theme.round(new BorderLayout(12, 0), Theme.LAV, 24);
                hero.setBorder(Theme.pad(16, 18, 16, 18));
                JPanel copy = Theme.vertical();
                Theme.add(copy, Theme.label("poppin' ✳", 26, Font.BOLD, Theme.INK));
                Theme.space(copy, 4);
                Theme.add(copy, Theme.label("Cute Interactive Web Studio is Live!", 13, Font.BOLD, Theme.INK));
                Theme.space(copy, 6);
                Theme.add(copy, Theme.label("URL: " + url + "  •  DB: " + toko.database(), 12, Font.PLAIN, Theme.INK));
                hero.add(copy, BorderLayout.CENTER);
                CollectibleArt art = new CollectibleArt("bunny", Theme.ROSE, 86);
                art.setPreferredSize(new Dimension(110, 86));
                hero.add(art, BorderLayout.EAST);
                root.add(hero, BorderLayout.CENTER);

                JPanel actions = Theme.panel(new FlowLayout(FlowLayout.RIGHT, 8, 0));
                actions.add(Theme.button("Buka Web UI ↗", Theme.PINK, () -> openBrowser(url)));
                actions.add(Theme.button("Classic Swing UI", Theme.MINT, () -> launchSwing(toko)));
                actions.add(Theme.button("Stop Server", Theme.WHITE, () -> {
                    webServer.stop();
                    System.exit(0);
                }));
                root.add(actions, BorderLayout.SOUTH);

                frame.setContentPane(root);
                frame.pack();
                frame.setMinimumSize(new Dimension(520, 230));
                frame.setLocationRelativeTo(null);
                frame.setVisible(true);
            } catch (Exception e) {
                JOptionPane.showMessageDialog(null, "Web Studio aktif di " + url + "\n(" + e.getMessage() + ")", "Poppin'", JOptionPane.INFORMATION_MESSAGE);
            }
        });
    }

    private static void launchSwing(Toko toko) {
        try {
            UIManager.setLookAndFeel(UIManager.getCrossPlatformLookAndFeelClassName());
            Theme.setup();
            new PoppinUI(toko).setVisible(true);
        } catch (Exception e) {
            JOptionPane.showMessageDialog(null, "Gagal membuka aplikasi: " + e.getMessage(), "Poppin'", JOptionPane.ERROR_MESSAGE);
        }
    }

    private static void openBrowser(String url) {
        try {
            if (Desktop.isDesktopSupported() && Desktop.getDesktop().isSupported(Desktop.Action.BROWSE)) {
                Desktop.getDesktop().browse(URI.create(url));
            }
        } catch (Exception ignored) {
            // Browser launch is best-effort; URL is printed and shown in launcher.
        }
    }
}
