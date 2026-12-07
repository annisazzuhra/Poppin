import javax.swing.*;
import javax.swing.border.*;
import javax.swing.plaf.basic.BasicScrollBarUI;
import java.awt.*;
import java.awt.event.*;
import java.text.NumberFormat;
import java.util.Locale;
/** Komponen visual dan palet pastel Poppin'. */
public final class Theme {
    public static final Color INK=Color.decode("#42344A"), MUTED=Color.decode("#786C7C"), BG=Color.decode("#FFF8F5"), WHITE=Color.WHITE, PINK=Color.decode("#EF8DB5"), ROSE=Color.decode("#F0A2C1"), LAV=Color.decode("#D2B3D4"), BLUE=Color.decode("#B5DCEA"), YELLOW=Color.decode("#FCEEA8"), MINT=Color.decode("#C6E5DF"), GREEN=Color.decode("#C7E778"), LINE=Color.decode("#EDE1E6");
    private Theme(){}
    public static void setup(){UIManager.put("Label.font",font(14,Font.PLAIN));UIManager.put("Button.font",font(14,Font.BOLD));UIManager.put("TextField.font",font(15,Font.PLAIN));UIManager.put("PasswordField.font",font(15,Font.PLAIN));UIManager.put("ComboBox.font",font(14,Font.PLAIN));UIManager.put("OptionPane.messageFont",font(14,Font.PLAIN));UIManager.put("Panel.background",BG);UIManager.put("Label.foreground",INK);UIManager.put("Table.font",font(14,Font.PLAIN));UIManager.put("TableHeader.font",font(13,Font.BOLD));}
    public static Font font(int size,int style){return new Font("SansSerif",style,size);}
    public static JLabel label(String s,int size,int style,Color c){JLabel l=new JLabel(s);l.setFont(font(size,style));l.setForeground(c);return l;}
    public static JLabel text(String s){return label(s,14,Font.PLAIN,MUTED);}
    public static JPanel panel(LayoutManager l){JPanel p=new JPanel(l);p.setOpaque(false);return p;}
    public static JPanel vertical(){JPanel p=panel(new FlowLayout());p.setLayout(new BoxLayout(p,BoxLayout.Y_AXIS));return p;}
    public static void add(JPanel p,Component c){if(c instanceof JComponent j)j.setAlignmentX(Component.LEFT_ALIGNMENT);p.add(c);}
    public static void space(JPanel p,int n){p.add(Box.createVerticalStrut(n));}
    public static Border pad(int a,int b,int c,int d){return new EmptyBorder(a,b,c,d);}
    public static String rupiah(long n){return "Rp "+NumberFormat.getIntegerInstance(Locale.forLanguageTag("id-ID")).format(n);}
    public static String html(String s){return s.replace("&","&amp;").replace("<","&lt;").replace(">","&gt;").replace("\"","&quot;");}
    public static Color color(String c){return switch(c){case "pink"->ROSE;case "rose"->PINK;case "blue"->BLUE;case "yellow"->YELLOW;case "mint"->MINT;case "green"->GREEN;default->LAV;};}
    public static JPanel round(LayoutManager l,Color bg,int arc){return new JPanel(l){ {setOpaque(false);} @Override protected void paintComponent(Graphics g){Graphics2D a=(Graphics2D)g.create();a.setRenderingHint(RenderingHints.KEY_ANTIALIASING,RenderingHints.VALUE_ANTIALIAS_ON);a.setColor(bg);a.fillRoundRect(0,0,getWidth(),getHeight(),arc,arc);a.dispose();super.paintComponent(g);} };}
    public static JButton button(String title,Color bg,Runnable action){JButton b=new JButton(title){ @Override protected void paintComponent(Graphics g){Graphics2D a=(Graphics2D)g.create();a.setRenderingHint(RenderingHints.KEY_ANTIALIASING,RenderingHints.VALUE_ANTIALIAS_ON);a.setColor(!isEnabled()?LINE:getModel().isPressed()?bg.darker():getModel().isRollover()?blend(bg,WHITE,.20):bg);a.fillRoundRect(0,0,getWidth(),getHeight(),18,18);a.dispose();super.paintComponent(g);} };b.setContentAreaFilled(false);b.setBorder(pad(11,17,11,17));b.setFocusPainted(false);b.setForeground(INK);b.setCursor(Cursor.getPredefinedCursor(Cursor.HAND_CURSOR));b.addActionListener(e->action.run());return b;}
    public static Color blend(Color a,Color b,double t){return new Color((int)(a.getRed()*(1-t)+b.getRed()*t),(int)(a.getGreen()*(1-t)+b.getGreen()*t),(int)(a.getBlue()*(1-t)+b.getBlue()*t));}
    public static void field(JTextField f){f.setBackground(WHITE);f.setForeground(INK);f.setBorder(new CompoundBorder(new LineBorder(LINE,1,true),pad(10,12,10,12)));f.setMaximumSize(new Dimension(Integer.MAX_VALUE,45));}
    public static JScrollPane scroll(Component c){JScrollPane s=new JScrollPane(c);s.setBorder(null);s.setOpaque(false);s.getViewport().setOpaque(false);s.getVerticalScrollBar().setUnitIncrement(18);s.getVerticalScrollBar().setPreferredSize(new Dimension(10,0));s.getVerticalScrollBar().setUI(new BasicScrollBarUI(){ protected JButton createDecreaseButton(int o){return hidden();} protected JButton createIncreaseButton(int o){return hidden();} private JButton hidden(){JButton b=new JButton();b.setPreferredSize(new Dimension(0,0));return b;} protected void paintTrack(Graphics g,JComponent c,Rectangle r){g.setColor(BG);g.fillRect(r.x,r.y,r.width,r.height);} protected void paintThumb(Graphics g,JComponent c,Rectangle r){if(r.isEmpty())return;Graphics2D a=(Graphics2D)g.create();a.setRenderingHint(RenderingHints.KEY_ANTIALIASING,RenderingHints.VALUE_ANTIALIAS_ON);a.setColor(LAV);a.fillRoundRect(r.x+2,r.y+2,Math.max(1,r.width-4),Math.max(1,r.height-4),7,7);a.dispose();}});s.setHorizontalScrollBarPolicy(ScrollPaneConstants.HORIZONTAL_SCROLLBAR_NEVER);return s;}
}
