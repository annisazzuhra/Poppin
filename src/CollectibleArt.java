import javax.swing.*;
import java.awt.*;
import java.awt.geom.*;
/** Ilustrasi vektor orisinal untuk placeholder katalog, tanpa file gambar eksternal. */
public class CollectibleArt extends JComponent {
    private final String kind; private final Color base; private final int height;
    public CollectibleArt(String kind,Color base,int height){this.kind=kind.toLowerCase();this.base=base;this.height=height;setPreferredSize(new Dimension(205,height));setMinimumSize(new Dimension(80,height));}
    @Override protected void paintComponent(Graphics graphics){
        Graphics2D g=(Graphics2D)graphics.create();g.setRenderingHint(RenderingHints.KEY_ANTIALIASING,RenderingHints.VALUE_ANTIALIAS_ON);
        int w=getWidth(),h=getHeight();g.setColor(Theme.blend(base,Color.WHITE,.30));g.fillRoundRect(0,0,w,h,23,23);
        g.setColor(new Color(255,255,255,95));for(int i=0;i<w;i+=31)for(int j=0;j<h;j+=30)g.fillOval(i+8,j+8,4,4);
        double scale=Math.min(w/220.0,h/166.0);g.translate((w-220*scale)/2,(h-166*scale)/2);g.scale(scale,scale);
        g.setColor(new Color(72,49,75,27));g.fillOval(58,139,104,12);
        if(kind.contains("charm")||kind.contains("keychain")){g.setStroke(new BasicStroke(6));g.setColor(Theme.INK);g.drawOval(99,14,22,24);g.drawLine(110,38,110,55);star(g,110,98,48,22,Theme.blend(base,Color.WHITE,.24));face(g,110,98);}
        else if(kind.contains("moon")){g.setColor(Theme.YELLOW);g.fillOval(61,24,105,108);g.setColor(Theme.blend(base,Color.WHITE,.30));g.fillOval(101,13,85,87);face(g,97,88);}
        else {
            Color body=Theme.blend(base,Color.WHITE,.63);boolean bunny=kind.contains("bunny")||kind.contains("labubu")||kind.contains("smiski");boolean cat=kind.contains("cat");boolean duck=kind.contains("duck");
            if(kind.contains("blind")||kind.contains("hirono")||kind.contains("sonny")||kind.contains("labubu")||kind.contains("smiski")){g.setColor(Theme.blend(base,Color.WHITE,.6));g.fillRoundRect(142,62,45,69,7,7);g.setColor(Theme.blend(base,Theme.INK,.14));g.fillRect(142,75,45,9);g.setFont(Theme.font(22,Font.BOLD));g.drawString("?",157,111);}
            g.setColor(Theme.blend(body,Theme.INK,.12));g.fillRoundRect(76,94,67,47,28,28);g.setColor(body);g.fillRoundRect(74,91,67,47,28,28);
            g.setColor(Theme.blend(body,Theme.INK,.12));g.fillOval(72,121,31,20);g.fillOval(116,121,31,20);
            g.setColor(body);g.fillOval(72,118,31,20);g.fillOval(116,118,31,20);
            if(bunny){g.setColor(Theme.blend(body,Theme.INK,.12));g.fillRoundRect(77,12,24,53,22,22);g.fillRoundRect(119,12,24,53,22,22);g.setColor(body);g.fillRoundRect(78,11,22,52,22,22);g.fillRoundRect(120,11,22,52,22,22);g.setColor(Theme.ROSE);g.fillRoundRect(85,20,8,31,8,8);g.fillRoundRect(127,20,8,31,8,8);}
            else if(cat){g.setColor(body);g.fillPolygon(new int[]{66,84,102},new int[]{57,18,52},3);g.fillPolygon(new int[]{118,137,154},new int[]{52,18,57},3);}
            else {g.setColor(body);g.fillOval(62,25,32,32);g.fillOval(126,25,32,32);g.setColor(Theme.blend(base,Color.WHITE,.2));g.fillOval(70,33,16,16);g.fillOval(134,33,16,16);}
            g.setColor(Theme.blend(body,Theme.INK,.12));g.fillRoundRect(61,40,98,68,51,51);g.setColor(body);g.fillRoundRect(61,37,98,68,51,51);
            face(g,110,72);if(duck){g.setColor(new Color(244,177,92));g.fillOval(97,76,26,11);}if(kind.contains("berry")){g.setColor(Theme.ROSE);g.fillOval(100,36,20,13);g.setColor(Theme.GREEN);g.fillOval(107,31,10,7);}
            g.setColor(Theme.blend(base,Theme.INK,.12));g.fillOval(101,113,18,10);
        }
        star(g,32,45,9,4,Color.WHITE);star(g,188,35,11,5,Color.WHITE);star(g,38,116,7,3,Theme.YELLOW);g.dispose();
    }
    private static void face(Graphics2D g,int x,int y){g.setColor(Theme.INK);g.fillOval(x-19,y-5,7,10);g.fillOval(x+12,y-5,7,10);g.setColor(Theme.ROSE);g.fillOval(x-28,y+8,13,6);g.fillOval(x+15,y+8,13,6);g.setColor(Theme.INK);g.setStroke(new BasicStroke(2));g.drawArc(x-5,y+1,10,9,190,160);}
    private static void star(Graphics2D g,int x,int y,int outer,int inner,Color c){Path2D p=new Path2D.Double();for(int n=0;n<10;n++){double a=-Math.PI/2+n*Math.PI/5,r=n%2==0?outer:inner;double px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;if(n==0)p.moveTo(px,py);else p.lineTo(px,py);}p.closePath();g.setColor(c);g.fill(p);}
}
