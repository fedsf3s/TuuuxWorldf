package dev.tuuux.visuals;

import net.minecraft.client.gui.DrawContext;
import net.minecraft.client.gui.screen.Screen;
import net.minecraft.client.gui.widget.ButtonWidget;
import net.minecraft.text.Text;

public final class TuuuxClickScreen extends Screen {
    private long openedAt;

    public TuuuxClickScreen() { super(Text.literal("TuuuxVisuals")); }

    @Override
    protected void init() {
        openedAt = System.currentTimeMillis();
        int left = width / 2 - 112;
        int top = height / 2 - 92;

        addDrawableChild(ButtonWidget.builder(toggleLabel("FPS HUD", TuuuxVisualsClient.showFps),
                b -> { TuuuxVisualsClient.showFps = !TuuuxVisualsClient.showFps; b.setMessage(toggleLabel("FPS HUD", TuuuxVisualsClient.showFps)); })
                .dimensions(left + 12, top + 52, 200, 22).build());
        addDrawableChild(ButtonWidget.builder(toggleLabel("Smooth UI", TuuuxVisualsClient.smoothUi),
                b -> { TuuuxVisualsClient.smoothUi = !TuuuxVisualsClient.smoothUi; b.setMessage(toggleLabel("Smooth UI", TuuuxVisualsClient.smoothUi)); })
                .dimensions(left + 12, top + 80, 200, 22).build());
        addDrawableChild(ButtonWidget.builder(Text.literal("CLOSE"), b -> close())
                .dimensions(left + 12, top + 118, 200, 22).build());
    }

    private static Text toggleLabel(String name, boolean enabled) {
        return Text.literal(name + "  [" + (enabled ? "ON" : "OFF") + "]");
    }

    @Override
    public void render(DrawContext context, int mouseX, int mouseY, float delta) {
        context.fill(0, 0, width, height, 0x9905090F);
        float t = Math.min(1f, (System.currentTimeMillis() - openedAt) / 180f);
        float anim = TuuuxVisualsClient.smoothUi ? t * t * (3f - 2f * t) : 1f;
        int w = 224, h = 166;
        int x = width / 2 - w / 2;
        int y = height / 2 - h / 2 + (int)((1f - anim) * 18f);
        context.fill(x - 2, y - 2, x + w + 2, y + h + 2, 0xFFFF7A18);
        context.fill(x, y, x + w, y + h, 0xFF10141D);
        context.fill(x, y, x + w, y + 30, 0xFF1B202B);
        context.fill(x, y + 29, x + w, y + 31, 0xFFFF7A18);
        context.drawText(textRenderer, "TUUUX", x + 12, y + 10, 0xFFFF8A2A, true);
        context.drawText(textRenderer, "VISUALS / CLIENT MENU", x + 82, y + 11, 0xFFE7EAF0, false);
        super.render(context, mouseX, mouseY, delta);
        context.drawText(textRenderer, "RIGHT SHIFT  •  CLOSE ANYTIME", x + 12, y + h - 15, 0xFF8C96A8, false);
    }

    @Override public boolean shouldPause() { return false; }
}
